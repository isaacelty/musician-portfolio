import { NextResponse, type NextRequest } from 'next/server'
import configPromise from '@/payload.config'

export const dynamic = 'force-dynamic'

// Dev-only: runs Payload's import-map generator inside the Next runtime
// (the payload CLI's tsx loader is broken on Node >= 20.19 due to a require(esm)
// interop bug — see docs/runbook.md).
export async function POST(req: NextRequest) {
  const secret = process.env.SEED_SECRET || process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }
  try {
    const req = eval('require') as (id: string) => { generateImportMap: (config: unknown, options?: unknown) => Promise<void> }
    const { generateImportMap } = req('payload/dist/bin/generateImportMap/index.js')
    const config = await configPromise
    await generateImportMap(config)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? `${err.message}\n${err.stack}` : 'failed' },
      { status: 500 },
    )
  }
}
