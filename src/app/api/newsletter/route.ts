import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getPayloadClient } from '@/lib/payload'
import { getNewsletterProvider } from '@/lib/newsletter'
import { rateLimit, clientIp } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'

const Schema = z.object({ email: z.string().email().max(200) })

export async function POST(req: NextRequest) {
  const ip = clientIp(req)
  const rl = rateLimit({ key: `newsletter:${ip}`, limit: 5, windowMs: 10 * 60 * 1000 })
  if (!rl.ok) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } })
  }

  const parsed = Schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid email.' }, { status: 400 })
  }

  const payload = await getPayloadClient()
  try {
    // Idempotent upsert
    const { docs } = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: parsed.data.email } },
      limit: 1,
    })
    if (docs.length) {
      return NextResponse.json({ ok: true, duplicate: true })
    }
    await payload.create({
      collection: 'subscribers',
      data: { email: parsed.data.email, syncStatus: 'pending' },
    })
  } catch {
    return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 500 })
  }

  // Try immediate sync; on failure the record stays "pending" for cron retry (AC-8.3.2)
  try {
    const provider = getNewsletterProvider()
    if (provider.name !== 'null') {
      const { id } = await provider.subscribe(parsed.data.email)
      const { docs } = await payload.find({
        collection: 'subscribers',
        where: { email: { equals: parsed.data.email } },
        limit: 1,
      })
      if (docs[0]) {
        await payload.update({
          collection: 'subscribers',
          id: docs[0].id,
          data: { syncStatus: 'synced', providerId: id ?? null },
        })
      }
    }
  } catch {
    // queued; generic success (AC-8.3.2)
  }

  return NextResponse.json({ ok: true })
}
