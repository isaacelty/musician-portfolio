import { Resend } from 'resend'

let client: Resend | null = null
function getClient(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null
  client ??= new Resend(process.env.RESEND_API_KEY)
  return client
}

export async function sendContactNotification(inquiry: {
  name: string
  email: string
  type: string
  subject?: string | null
  message: string
}): Promise<boolean> {
  const c = getClient()
  if (!c) {
    console.warn('[email] RESEND_API_KEY not set; notification skipped (dev mode)')
    return false
  }
  const to = process.env.CONTACT_NOTIFY_EMAIL || 'owner@example.com'
  const { error } = await c.emails.send({
    from: process.env.EMAIL_FROM || 'no-reply@example.com',
    to,
    subject: `[${inquiry.type}] ${inquiry.subject || 'New inquiry'} — ${inquiry.name}`,
    text: `From: ${inquiry.name} <${inquiry.email}>\nType: ${inquiry.type}\n\n${inquiry.message}\n\nReply directly to ${inquiry.email}.`,
    replyTo: inquiry.email,
  })
  return !error
}

export async function sendMagicLink(email: string, url: string): Promise<boolean> {
  const c = getClient()
  if (!c) {
    console.warn('[email] magic link skipped (dev, no RESEND_API_KEY):', url)
    return false
  }
  const { error } = await c.emails.send({
    from: process.env.EMAIL_FROM || 'no-reply@example.com',
    to: email,
    subject: 'Your admin sign-in link',
    text: `Sign in: ${url}\n\nThis link expires in 15 minutes. If you did not request it, ignore this email.`,
  })
  return !error
}
