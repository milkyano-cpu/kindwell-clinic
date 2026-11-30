import type Stripe from 'stripe'
import { stripe } from './client'
import { getAppointmentById, updateAppointment, deleteAppointment } from '@/lib/medirecords/appointments'
import { redis } from '@/lib/redis'
import { logger } from '@/lib/logger'
import { downloadSubmissionPdf, submissionLink } from '@/lib/jotform'
import { uploadConsentPdf } from '@/lib/medirecords/correspondence'

export function verifyWebhookSignature(payload: string, signature: string): Stripe.Event {
  return stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET!)
}

export async function handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  if (session.payment_status !== 'paid') return

  const { appointmentId, serviceCategory, consultationMode, scheduleTime, intakeFormId, intakeSubmissionId } = session.metadata ?? {}
  if (!appointmentId) return

  const existing = await getAppointmentById(appointmentId)

  await updateAppointment(appointmentId, {
    patientId: existing.patientId,
    appointmentTypeId: existing.appointmentTypeId,
    scheduleTime: existing.scheduleTime,
    appointmentStatus: 3,
    appointmentIntervalCode: existing.appointmentIntervalCode,
    providerId: existing.providerId,
    roomId: existing.roomId,
    notes: existing.notes,
    walkIn: existing.walkIn,
    firstAvailableDoctor: existing.firstAvailableDoctor,
    urgency: existing.urgency,
    emailReminder: existing.emailReminder,
    reminderMethod: existing.reminderMethod,
    reminderType: existing.reminderType,
  })

  if (redis) await redis.zrem('slot-locks', appointmentId)

  await logger.log({
    event: 'booking.confirmed',
    appointmentId,
    stripePaymentIntentId: (session.payment_intent as string) ?? session.id,
    serviceCategory: serviceCategory ?? '',
    consultationMode: consultationMode ?? '',
    scheduleTime: scheduleTime ?? '',
  })

  if (intakeFormId && intakeSubmissionId && intakeSubmissionId !== 'local-demo') {
    await attachIntakePdf(appointmentId, existing.patientId, existing.providerId, intakeFormId, intakeSubmissionId)
  }
}

// Paid bookings only, so abandoned checkouts never put a form on a patient's record.
// Throws on failure so Stripe retries the webhook; everything before this in the handler is safe to repeat.
async function attachIntakePdf(
  appointmentId: string,
  patientId: string,
  providerId: string | null,
  formId: string,
  submissionId: string,
): Promise<void> {
  const recipientId = providerId ?? process.env.MEDIRECORDS_INTAKE_RECIPIENT_ID
  if (!recipientId) {
    await logger.log({ event: 'intake.pdf_skipped', appointmentId, reason: 'no recipient' })
    return
  }
  // Stripe retries webhooks; upload once per appointment (marked only after a successful upload)
  const doneKey = `intake-pdf:${appointmentId}`
  if (redis && (await redis.get(doneKey))) return

  try {
    const pdf = await downloadSubmissionPdf(formId, submissionId)
    await uploadConsentPdf({
      patientId,
      recipientId,
      subject: 'Intake & consent form (online booking)',
      pdf,
      fileName: `intake-${submissionId}.pdf`,
      notes: `Jotform submission ${submissionId}: ${submissionLink(submissionId)}`,
    })
    if (redis) await redis.set(doneKey, 1, { ex: 30 * 24 * 3600 })
    await logger.log({ event: 'intake.pdf_uploaded', appointmentId })
  } catch (err) {
    await logger.log({ event: 'intake.pdf_failed', appointmentId, error: (err as Error).message })
    throw err
  }
}

export async function handleCheckoutExpired(session: Stripe.Checkout.Session): Promise<void> {
  const { appointmentId } = session.metadata ?? {}
  if (!appointmentId) return

  await deleteAppointment(appointmentId)
  if (redis) await redis.zrem('slot-locks', appointmentId)

  await logger.log({
    event: 'booking.payment_failed',
    appointmentId,
    stripePaymentIntentId: (session.payment_intent as string) ?? session.id,
  })
}
