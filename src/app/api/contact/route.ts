import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getPayloadClient } from '@/lib/payload'
import { verifyTurnstile } from '@/lib/turnstile'
import { rateLimit, clientIp, hashIp } from '@/lib/rateLimit'
import { sendContactNotification } from '@/lib/email'
import { logger } from '@/lib/logger'

export const dynamic = 'force-dynamic'

const InquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().max(200),
  type: z.enum(['booking', 'collab', 'press', 'licensing', 'other']),
  subject: z.string().trim().max(200).optional().default(''),
  message: z.string().trim().min(20).max(5000),
  turnstileToken: z.string().optional().default(''),
})

export async function POST(req: NextRequest) {
  const ip = clientIp(req)

  // Rate limit: 5 submissions / 10 min / IP (AC-8.1.3)
  const rl = rateLimit({ key: `contact:${ip}`, limit: 5, windowMs: 10 * 60 * 1000 })
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Too many submissions. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = InquirySchema.safeParse(body)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path.join('.')] = issue.message
    }
    return NextResponse.json({ error: 'Validation failed.', fieldErrors }, { status: 400 })
  }
  const data = parsed.data

  // Turnstile (AC-8.1.2)
  const human = await verifyTurnstile(data.turnstileToken, ip)
  if (!human) {
    return NextResponse.json({ error: 'Spam verification failed. Please reload and try again.' }, { status: 403 })
  }

  const payload = await getPayloadClient()
  try {
    await payload.create({
      collection: 'inquiries',
      data: {
        name: data.name,
        email: data.email,
        type: data.type,
        subject: data.subject,
        message: data.message,
        ipHash: hashIp(ip),
        userAgent: req.headers.get('user-agent')?.slice(0, 300) ?? '',
      },
    })
  } catch (err) {
    logger.error({ msg: 'inquiry persist failed', err })
    return NextResponse.json({ error: 'Could not store your message. Please try again.' }, { status: 500 })
  }

  // Notification is non-fatal for the visitor
  const notified = await sendContactNotification(data)
  logger.info({ msg: 'inquiry received', type: data.type, notified, ipHash: hashIp(ip) })

  return NextResponse.json({ ok: true })
}
