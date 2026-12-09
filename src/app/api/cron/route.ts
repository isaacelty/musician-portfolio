import { NextResponse, type NextRequest } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { syncPendingSubscribers } from '@/lib/newsletter'
import { revalidatePath } from 'next/cache'

export const dynamic = 'force-dynamic'

// Scheduled publishing (AC-10.2.2 / US-7.1.2 pattern) + subscriber sync.
// Protected by CRON_SECRET — Vercel Cron hits this every 5 minutes.
export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization')
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }

  const payload = await getPayloadClient()
  const now = new Date()

  // publish scheduled releases whose publishAt has passed
  const { docs: scheduled } = await payload.find({
    collection: 'releases',
    where: { and: [{ _status: { equals: 'draft' } }, { publishAt: { less_than_equal: now.toISOString() } }] },
    limit: 50,
    draft: true,
  })

  let published = 0
  for (const doc of scheduled) {
    const release = doc as { id: string | number; publishAt?: string; slug?: string }
    if (release.publishAt) {
      await payload.update({
        collection: 'releases',
        id: release.id,
        draft: true,
        data: { _status: 'published' },
      })
      if (release.slug) revalidatePath(`/work/${release.slug}`)
      revalidatePath('/work')
      published++
    }
  }

  const synced = await syncPendingSubscribers(payload)
  if (published > 0) revalidatePath('/')

  return NextResponse.json({ ok: true, published, syncedSubscribers: synced })
}
