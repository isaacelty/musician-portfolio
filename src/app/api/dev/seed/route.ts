import { NextResponse, type NextRequest } from 'next/server'
import { seedContent } from '@/seedContent'

export const dynamic = 'force-dynamic'

// Dev-only seeding endpoint. Guarded by SEED_SECRET (falls back to CRON_SECRET).
export async function POST(req: NextRequest) {
  const secret = process.env.SEED_SECRET || process.env.CRON_SECRET
  const auth = req.headers.get('authorization')
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }
  try {
    const result = await seedContent()
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'seed failed' },
      { status: 500 },
    )
  }
}
