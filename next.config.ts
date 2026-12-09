import type { NextConfig } from 'next'

const withSentry = (config: NextConfig): NextConfig =>
  process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN
    ? require('@sentry/nextjs').withSentryConfig(config, { silent: true })
    : config

const nextConfig: NextConfig = withSentry({
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' }, // media served from Vercel Blob CDN
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
  experimental: {
    serverActions: { bodySizeLimit: '10mb' },
  },
})

export default nextConfig
