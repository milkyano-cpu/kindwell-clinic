import { type NextRequest, NextResponse } from 'next/server'
import { withACL } from '@/lib/acl/with-acl'
import { getProviders, providerOffersMode } from '@/lib/medirecords/providers'
import { resolveBookingType } from '@/lib/medirecords/booking-types'

export const GET = withACL(
  async (req: NextRequest) => {
    const q = req.nextUrl.searchParams
    const mode = q.get('mode')
    const service = q.get('service')
    const type = q.get('type')
    let providers = await getProviders()

    if (mode === 'face-to-face' || mode === 'telehealth') {
      providers = providers.filter(p => providerOffersMode(p.id, mode))
      // Only doctors whose MediRecords sessions take this consultation (and who have sessions at all)
      if ((service === 'alternative-medicine' || service === 'smoking-cessation') && (type === 'initial' || type === 'follow-up')) {
        const offers = await Promise.all(providers.map(p => resolveBookingType(service, mode, type, p.id).catch(() => null)))
        providers = providers.filter((_, i) => offers[i])
      }
    }
    return NextResponse.json({ providers })
  },
  { rateLimit: 'default' },
)
