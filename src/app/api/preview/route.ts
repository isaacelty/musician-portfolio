import { NextResponse, type NextRequest } from 'next/server'
import { draftMode } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import { verifyPreview } from '@/lib/preview'

export const dynamic = 'force-dynamic'

// Signed draft preview (AC-10.2.1). Admin panel links get a token via PREVIEW_SECRET.
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const collection = url.searchParams.get('collection') ?? 'releases'
  const id = url.searchParams.get('id')
  const token = url.searchParams.get('token')

  if (!id || !token || !verifyPreview(collection, id, token)) {
    return NextResponse.json({ error: 'Invalid or missing preview token.' }, { status: 403 })
  }

  const payload = await getPayloadClient()
  const doc = await payload.findByID({ collection, id, draft: true })
  if (!doc) return NextResponse.json({ error: 'Not found.' }, { status: 404 })

  const draft = await draftMode()
  await draft.enable()

  const slug = (doc as { slug?: string }).slug
  const target = collection === 'releases' && slug ? `/work/${slug}?preview=1` : `/?preview=1`
  return NextResponse.redirect(new URL(target, url.origin))
}
