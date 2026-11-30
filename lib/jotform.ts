import { redis } from '@/lib/redis'

const API_KEY = process.env.JOTFORM_API_KEY
const TTL = 2 * 60 * 60 // 2h: covers the 30-min slot lock plus a slow form
const devStore = new Map<string, string>() // local dev without Redis only

type JotformSubmission = { id: string; answers?: Record<string, { name?: string; answer?: unknown }> }

// Jotform doesn't sign webhooks, so we ask its API whether a submission carrying our booking ref exists.
// shortcut: scans the 50 newest submissions, fine at clinic volume; switch to a webhook-fed lookup if volume grows
async function findSubmission(formId: string, ref: string): Promise<string | null> {
  const url = `https://api.jotform.com/form/${formId}/submissions?limit=50&orderby=created_at`
  const res = await fetch(url, { headers: { APIKEY: API_KEY! }, cache: 'no-store' })
  if (!res.ok) throw new Error(`Jotform API ${res.status}`)
  const { content } = (await res.json()) as { content: JotformSubmission[] }
  const hit = content.find((s) =>
    Object.values(s.answers ?? {}).some((a) => a.name === 'bookingRef' && a.answer === ref),
  )
  return hit?.id ?? null
}

/** Verify the intake form for this booking ref and remember it. Returns the submission id, or null. */
export async function verifyIntake(formId: string, ref: string): Promise<string | null> {
  let submissionId: string | null
  if (API_KEY) {
    submissionId = await findSubmission(formId, ref)
  } else if (process.env.NODE_ENV !== 'production') {
    submissionId = 'local-demo' // no Kindwell API key yet: local demo trusts the browser's submit signal
  } else {
    throw new Error('JOTFORM_API_KEY missing')
  }
  if (!submissionId) return null
  if (redis) await redis.set(`intake:${ref}`, submissionId, { ex: TTL })
  else devStore.set(ref, submissionId)
  return submissionId
}

export async function getIntakeSubmission(ref: string): Promise<string | null> {
  if (redis) return redis.get<string>(`intake:${ref}`)
  if (process.env.NODE_ENV === 'production') return null // fail closed
  return devStore.get(ref) ?? null
}

/** Link for clinic staff; opens only when logged in to Kindwell's Jotform account. */
export function submissionLink(submissionId: string): string {
  return `https://www.jotform.com/submission/${submissionId}`
}

// shortcut: pdf-converter isn't in Jotform's official API docs (taken from a Jotform staff answer); if it breaks, staff still have the submission link in the appointment notes
export async function downloadSubmissionPdf(formId: string, submissionId: string): Promise<Blob> {
  if (!API_KEY) throw new Error('JOTFORM_API_KEY missing')
  const url = `https://api.jotform.com/pdf-converter/${formId}/fill-pdf?download=1&submissionID=${submissionId}`
  const res = await fetch(url, { headers: { APIKEY: API_KEY }, cache: 'no-store' })
  if (!res.ok) throw new Error(`Jotform PDF ${res.status}`)
  const pdf = await res.blob()
  if (!pdf.type.includes('pdf')) throw new Error(`Jotform PDF returned ${pdf.type || 'unknown type'}`)
  return pdf
}
