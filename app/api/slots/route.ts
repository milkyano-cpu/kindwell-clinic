import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withACL } from '@/lib/acl/with-acl'
import { getAvailableSlots } from '@/lib/medirecords/availability'
import { getGrossCents } from '@/lib/stripe/fee'
import { resolveBookingType } from '@/lib/medirecords/booking-types'

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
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

    const { date, mode, type, service, providerId } = result.data
    // Slot length comes from the doctor's MediRecords appointment type, not from the browser
    const booking = await resolveBookingType(service, mode, type, providerId)
    if (!booking) return NextResponse.json({ date, slots: [], fee: null })

    const [slots, grossCents] = await Promise.all([
      getAvailableSlots({ date, mode, appointmentTypeId: booking.appointmentTypeId, durationMinutes: booking.durationMinutes, providerId }),
      getGrossCents(mode, type, service, booking.priceDurationMinutes),
    ])

    return NextResponse.json({
      date,
      slots, // { time: string; available: boolean }[]
      fee: { grossCents, durationMinutes: booking.durationMinutes },
    })
  },
  { rateLimit: 'default' },
)
