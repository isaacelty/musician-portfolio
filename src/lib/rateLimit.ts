// Simple in-memory sliding-window rate limiter (AC-8.1.3).
// Single-instance only; swap for Upstash Redis in front of multiple regions.
type Bucket = { timestamps: number[] }
const buckets = new Map<string, Bucket>()

export function rateLimit(opts: {
  key: string
  limit: number
  windowMs: number
}): { ok: boolean; retryAfter: number } {
  const now = Date.now()
  const bucket = buckets.get(opts.key) ?? { timestamps: [] }
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < opts.windowMs)
  if (bucket.timestamps.length >= opts.limit) {
    const oldest = bucket.timestamps[0]
    return { ok: false, retryAfter: Math.ceil((oldest + opts.windowMs - now) / 1000) }
  }
  bucket.timestamps.push(now)
  buckets.set(opts.key, bucket)
  // occasional GC
  if (buckets.size > 1000) {
    for (const [k, b] of buckets) {
      if (!b.timestamps.some((t) => now - t < opts.windowMs)) buckets.delete(k)
    }
  }
  return { ok: true, retryAfter: 0 }
}

export function clientIp(req: Request): string {
  const h = req.headers
  return (
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'unknown'
  )
}

import { createHash } from 'node:crypto'
export function hashIp(ip: string): string {
  return createHash('sha256').update(ip + (process.env.PAYLOAD_SECRET ?? '')).digest('hex').slice(0, 32)
}
