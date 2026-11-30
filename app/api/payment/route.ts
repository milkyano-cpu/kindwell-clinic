import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withACL } from '@/lib/acl/with-acl'
import { createBookingCheckoutSession } from '@/lib/stripe/payment'
import { logger } from '@/lib/logger'
import { intakeFormFor } from '@/lib/booking/intake-config'
import { getIntakeSubmission } from '@/lib/jotform'

const schema = z.object({
  appointmentId: z.string().uuid(),
  consultationMode: z.enum(['telehealth', 'face-to-face']),
  appointmentType: z.enum(['initial', 'follow-up']),
  serviceCategory: z.enum(['alternative-medicine', 'smoking-cessation']),
  scheduleTime: z.string(),
  durationMinutes: z.number().int().positive().optional(),
  intakeRef: z.string().uuid().optional(),
})

export const POST = withACL(
  async (_, body: z.infer<typeof schema>) => {
    // New patients can't pay until their intake form is verified (legal requirement for Kindwell)
    const intakeFormId = body.appointmentType === 'initial' ? intakeFormFor(body.serviceCategory) : undefined
    const intakeSubmissionId = intakeFormId && body.intakeRef ? await getIntakeSubmission(body.intakeRef) : null
    if (intakeFormId && !intakeSubmissionId) {
      return NextResponse.json({ error: 'Please complete the intake form before paying.', type: 'intake_required' }, { status: 403 })
    }

    const session = await createBookingCheckoutSession({
      appointmentId: body.appointmentId,
      consultationMode: body.consultationMode,
      appointmentType: body.appointmentType,
      serviceCategory: body.serviceCategory,
      scheduleTime: body.scheduleTime,
      durationMinutes: body.durationMinutes,
      ...(intakeFormId && intakeSubmissionId ? { intakeFormId, intakeSubmissionId } : {}),
    })

    await logger.log({
      event: 'booking.payment_initiated',
      appointmentId: body.appointmentId,
      stripePaymentIntentId: (session.payment_intent as string) ?? session.id,
      consultationMode: body.consultationMode,
      serviceCategory: body.serviceCategory,
      scheduleTime: body.scheduleTime,
    })

    return NextResponse.json({ url: session.url })
  },
  {
    schema,
    rateLimit: 'payment',
  },
)
