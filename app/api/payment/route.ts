import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withACL } from '@/lib/acl/with-acl'
import { createBookingCheckoutSession } from '@/lib/stripe/payment'
import { logger } from '@/lib/logger'
import { intakeFormFor } from '@/lib/booking/intake-config'
import { getIntakeSubmission } from '@/lib/jotform'
import { appointmentTypeInfo, getAppointmentById } from '@/lib/medirecords/appointments'

const schema = z.object({
  appointmentId: z.string().uuid(),
  intakeRef: z.string().uuid().optional(),
  // The client still sends these; price, mode and intake rules come from the booked appointment instead
  consultationMode: z.enum(['telehealth', 'face-to-face']).optional(),
  appointmentType: z.enum(['initial', 'follow-up']).optional(),
  serviceCategory: z.enum(['alternative-medicine', 'smoking-cessation']).optional(),
  scheduleTime: z.string().optional(),
  durationMinutes: z.number().int().positive().optional(),
})

export const POST = withACL(
  async (_, body: z.infer<typeof schema>) => {
    const appt = await getAppointmentById(body.appointmentId)
    const booked = appointmentTypeInfo(appt.appointmentTypeId)
    if (!booked || appt.appointmentStatus !== 2) {
      return NextResponse.json({ error: 'This booking can no longer be paid. Please start again.' }, { status: 409 })
    }

    // New patients can't pay until their intake form is verified (legal requirement for Kindwell)
    const intakeFormId = booked.type === 'initial' ? intakeFormFor(booked.service) : undefined
    const intakeSubmissionId = intakeFormId && body.intakeRef ? await getIntakeSubmission(body.intakeRef) : null
    if (intakeFormId && !intakeSubmissionId) {
      return NextResponse.json({ error: 'Please complete the intake form before paying.', type: 'intake_required' }, { status: 403 })
    }

    const scheduleTime = appt.scheduleTime.slice(0, 16)
    const session = await createBookingCheckoutSession({
      appointmentId: body.appointmentId,
      consultationMode: booked.mode,
      appointmentType: booked.type,
      serviceCategory: booked.service,
      scheduleTime,
      durationMinutes: booked.durationMinutes,
      ...(intakeFormId && intakeSubmissionId ? { intakeFormId, intakeSubmissionId } : {}),
    })

    await logger.log({
      event: 'booking.payment_initiated',
      appointmentId: body.appointmentId,
      stripePaymentIntentId: (session.payment_intent as string) ?? session.id,
      consultationMode: booked.mode,
      serviceCategory: booked.service,
      scheduleTime,
    })

    return NextResponse.json({ url: session.url })
  },
  {
    schema,
    rateLimit: 'payment',
  },
)
