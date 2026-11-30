import { NextResponse } from 'next/server'
import { z } from 'zod'
import { withACL } from '@/lib/acl/with-acl'
import { intakeFormFor } from '@/lib/booking/intake-config'
import { verifyIntake } from '@/lib/jotform'

const schema = z.object({
  intakeRef: z.string().uuid(),
  serviceCategory: z.enum(['alternative-medicine', 'smoking-cessation']),
})

export const POST = withACL(
  async (_, body: z.infer<typeof schema>) => {
    const formId = intakeFormFor(body.serviceCategory)
    if (!formId) return NextResponse.json({ error: 'No intake form for this service.' }, { status: 400 })

    const submissionId = await verifyIntake(formId, body.intakeRef)
    if (!submissionId) {
      return NextResponse.json({ error: 'We could not find your intake form yet. Please try again in a moment.' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  },
  { schema, rateLimit: 'default' },
)
