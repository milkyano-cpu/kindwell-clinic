import Stripe from 'stripe'

// Local demo only: STRIPE_MOCK_PORT sends Stripe calls to scripts/mock-services.mjs. Ignored in production.
const mockPort = process.env.NODE_ENV !== 'production' || process.env.DEMO_MODE === '1' ? process.env.STRIPE_MOCK_PORT : undefined

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  typescript: true,
  ...(mockPort ? { host: 'localhost', port: mockPort, protocol: 'http' as const } : {}),
})
