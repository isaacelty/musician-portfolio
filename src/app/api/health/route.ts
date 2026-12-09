import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const payload = await getPayloadClient()
    const { totalDocs } = await payload.find({ collection: 'releases', limit: 1 })
    return NextResponse.json({ status: 'ok', releases: totalDocs, time: new Date().toISOString() })
  } catch (err) {
    return NextResponse.json(
      { status: 'degraded', error: err instanceof Error ? err.message : 'unknown' },
      { status: 503 },
    )
  }
}
