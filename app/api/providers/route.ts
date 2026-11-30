import { type NextRequest, NextResponse } from 'next/server'
import { withACL } from '@/lib/acl/with-acl'
import { getProviders, providerOffersMode } from '@/lib/medirecords/providers'

export const GET = withACL(
  async (req: NextRequest) => {
    const mode = req.nextUrl.searchParams.get('mode')
    const providers = await getProviders()
    return NextResponse.json({
      providers: mode === 'face-to-face' || mode === 'telehealth'
        ? providers.filter(p => providerOffersMode(p.id, mode))
        : providers,
    })
  },
  { rateLimit: 'default' },
)
