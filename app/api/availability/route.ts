import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withACL } from '@/lib/acl/with-acl'
import { getAvailableDatesForMonth } from '@/lib/medirecords/availability'
import { resolveBookingType } from '@/lib/medirecords/booking-types'

const querySchema = z.object({
  year: z.string().regex(/^\d{4}$/).transform(Number),
  month: z.string().regex(/^([1-9]|1[0-2])$/).transform(Number),
  mode: z.enum(['telehealth', 'face-to-face']),
  type: z.enum(['initial', 'follow-up']),
  service: z.enum(['alternative-medicine', 'smoking-cessation']),
  duration: z.string().regex(/^\d+$/).transform(Number).optional(),
  providerId: z.string().uuid().optional(),
})

export const GET = withACL(
  async (req: NextRequest) => {
    const params = Object.fromEntries(req.nextUrl.searchParams)
    const result = querySchema.safeParse(params)

    if (!result.success) {
      return NextResponse.json({ error: result.error.flatten() }, { status: 400 })
    }

    const { year, month, mode, type, service, providerId } = result.data
    const booking = await resolveBookingType(service, mode, type, providerId)
    if (!booking) return NextResponse.json({ availableDates: [] })

    const availableDates = await getAvailableDatesForMonth({
      year,
      month,
      mode,
      appointmentTypeId: booking.appointmentTypeId,
      durationMinutes: booking.durationMinutes,
      providerId,
    })

    return NextResponse.json({ availableDates })
  },
  { rateLimit: 'default' },
)
