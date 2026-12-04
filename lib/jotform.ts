import { redis } from '@/lib/redis'

const API_KEY = process.env.JOTFORM_API_KEY
const IS_PROD = process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== '1'
const TTL = 24 * 60 * 60 // a patient may fill the form, then come back later the same day to pay
// Local dev without Redis only. On globalThis because Next dev bundles each API route with its own copy of this module.
const devStore: Map<string, string> = ((globalThis as { __kindwellIntake?: Map<string, string> }).__kindwellIntake ??= new Map())

type JotformSubmission = { id: string; answers?: Record<string, { name?: string; answer?: unknown }> }

// Jotform doesn't sign webhooks, so we ask its API whether a submission carrying our booking ref exists.
// Filtering on the last 3 days keeps the search independent of the API's sort order.
async function findSubmission(formId: string, ref: string): Promise<string | null> {
  const since = new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ')
  const filter = encodeURIComponent(JSON.stringify({ 'created_at:gt': since }))
  const url = `https://api.jotform.com/form/${formId}/submissions?limit=1000&filter=${filter}`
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
  if (IS_PROD && (!API_KEY || !redis)) throw new Error('Intake check needs JOTFORM_API_KEY and Redis in production')

  // No Kindwell API key yet: the local demo trusts the browser's submit signal
  const submissionId = API_KEY ? await findSubmission(formId, ref) : 'local-demo'
  if (!submissionId) return null
  if (redis) await redis.set(`intake:${ref}`, submissionId, { ex: TTL })
  else devStore.set(ref, submissionId)
  return submissionId
}

export async function getIntakeSubmission(ref: string): Promise<string | null> {
  if (redis) return redis.get<string>(`intake:${ref}`)
  if (IS_PROD) return null // fail closed
  return devStore.get(ref) ?? null
}

/** Link for clinic staff; opens only when logged in to Kindwell's Jotform account. */
export function submissionLink(submissionId: string): string {
  return `https://www.jotform.com/submission/${submissionId}`
}

// generatePDF returns the submission as Jotform's standard PDF (tested 2 Dec on a test form; pdf-converter/fill-pdf
// answered 400 "draw-pdf-answers" there). If it breaks, staff still have the submission link in the appointment notes.
export async function downloadSubmissionPdf(formId: string, submissionId: string): Promise<Blob> {
  if (!API_KEY) throw new Error('JOTFORM_API_KEY missing')
  const url = `https://api.jotform.com/generatePDF?formid=${formId}&submissionid=${submissionId}&download=1`
  const res = await fetch(url, { headers: { APIKEY: API_KEY }, cache: 'no-store' })
  if (!res.ok) throw new Error(`Jotform PDF ${res.status}`)
  const bytes = new Uint8Array(await res.arrayBuffer())
  // Check the file itself; Jotform may label a PDF download as application/octet-stream
  if (String.fromCharCode(...bytes.slice(0, 4)) !== '%PDF') throw new Error('Jotform PDF: response is not a PDF')
  return new Blob([bytes], { type: 'application/pdf' })
}
