import { createHmac, timingSafeEqual } from 'node:crypto'

// Signed preview tokens for draft previews (AC-10.2.1)
export function signPreview(collection: string, id: string | number): string {
  const secret = process.env.PREVIEW_SECRET || 'dev-preview-secret'
  return createHmac('sha256', secret).update(`${collection}:${id}`).digest('hex')
}

export function verifyPreview(collection: string, id: string | number, token: string): boolean {
  const expected = signPreview(collection, id)
  const a = Buffer.from(expected)
  const b = Buffer.from(token ?? '')
  return a.length === b.length && timingSafeEqual(a, b)
}
