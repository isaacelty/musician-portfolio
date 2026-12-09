import type { MetadataRoute } from 'next'
import { getPayloadSafe } from '@/lib/payload'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/work`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/epk`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.7 },
  ]
  try {
    const payload = await getPayloadSafe()
    if (payload) {
      const { docs: releases } = await payload.find({
        collection: 'releases',
        where: { _status: { equals: 'published' } },
        limit: 500,
      })
      for (const r of releases as Array<{ slug?: string }>) {
        entries.push({ url: `${base}/work/${r.slug}`, changeFrequency: 'monthly', priority: 0.8 })
      }
      const { docs: pages } = await payload.find({
        collection: 'pages',
        where: { _status: { equals: 'published' } },
        limit: 100,
      })
      for (const p of pages as Array<{ slug?: string }>) {
        entries.push({ url: `${base}/${p.slug}`, changeFrequency: 'yearly', priority: 0.3 })
      }
    }
  } catch {
    // DB not reachable at build time — static routes only
  }
  return entries
}
