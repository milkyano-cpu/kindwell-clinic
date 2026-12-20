/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { cpus: 3 },
  async headers() {
    return [{ source: '/:path*', headers: [
      {key:'Content-Security-Policy',value:"connect-src 'self'; frame-src 'none'; form-action 'none'; object-src 'none'"},
      {key:'X-Robots-Tag',value:'noindex, nofollow'}
    ] }]
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  // Local demo shared through a Cloudflare quick tunnel
  allowedDevOrigins: ['*.trycloudflare.com'],
  devIndicators: false,
  // Local demo only: DEMO_LIVE_READS=https://www.kindwell.com.au shows the live site's real face-to-face dates and
  // free slots (its public read-only endpoints). Telehealth hours, booking, patients and payment stay on
  // scripts/mock-services.mjs.
  async rewrites() {
    const demo = process.env.NODE_ENV !== 'production' || process.env.DEMO_MODE === '1'
    const live = demo && process.env.DEMO_LIVE_READS
    const mockPort = demo && process.env.STRIPE_MOCK_PORT
    const mockCheckout = mockPort ? [{ source: '/mock-checkout/:path*', destination: `http://localhost:${mockPort}/checkout/:path*` }] : []
    if (!live) return { beforeFiles: mockCheckout }
    return {
      beforeFiles: [
        ...mockCheckout,
        ...['availability', 'slots'].map((r) => ({
          source: `/api/${r}`,
          has: [{ type: 'query', key: 'mode', value: 'face-to-face' }],
          // the live site still books smoking cessation in 15-min slots; the demo shows the new 10-min ones
          missing: [{ type: 'query', key: 'service', value: 'smoking-cessation' }],
          destination: `${live}/api/${r}`,
        })),
      ],
    }
  },
}

export default nextConfig
