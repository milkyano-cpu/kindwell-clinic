import { mrClient } from './client'

const PRACTICE_ID = process.env.MEDIRECORDS_PRACTICE_ID!
const CATEGORY_CONSENT = 8
const SENDER_PRACTICE = 2
const LETTER_UNCHECKED = 2 // lands in the doctor's list to review

/** Attach a PDF to the patient's Correspondence tab (inbound, category Consent). */
export async function uploadConsentPdf(opts: {
  patientId: string
  recipientId: string // MediRecords user id of the doctor/staff who should review it
  subject: string
  pdf: Blob
  fileName: string
  notes?: string
}): Promise<void> {
  const importDate = new Date().toLocaleDateString('en-CA', {
    timeZone: process.env.PRACTICE_TIMEZONE ?? 'Australia/Melbourne',
  }) // YYYY-MM-DD

  const form = new FormData()
  form.set('practiceId', PRACTICE_ID)
  form.set('patientId', opts.patientId)
  form.set('importDate', importDate)
  form.set('category', String(CATEGORY_CONSENT))
  form.set('subject', opts.subject.slice(0, 100))
  form.set('senderType', String(SENDER_PRACTICE))
  form.set('senderId', PRACTICE_ID)
  form.set('recipientId', opts.recipientId)
  form.set('letterStatus', String(LETTER_UNCHECKED))
  if (opts.notes) form.set('notes', opts.notes.slice(0, 500))
  form.set('attachment', opts.pdf, opts.fileName)

  await mrClient.upload(`/v1/upload/patients/${opts.patientId}/correspondences/inbounds`, form)
}
