import type { Metadata } from 'next'
import { getPayloadClient } from '@/lib/payload'
import { WorkBrowser } from '@/components/site/WorkBrowser'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Music & Work',
  description: 'Releases, productions and credits of Elty The RP — filterable catalog.',
  alternates: { canonical: '/work' },
}

export default async function WorkPage() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'releases',
    where: { _status: { equals: 'published' } },
    limit: 200,
    sort: '-year',
  })
  const items = (docs as unknown as any[]).map((d) => ({
    ...d,
    tags: (d.tags ?? []).map((t: { tag: string }) => t.tag),
  }))

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold sm:text-5xl">Music &amp; Work</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Releases, productions and credits. Filter by type, genre, year — or search.
      </p>
      <div className="mt-10">
        <WorkBrowser items={items} />
      </div>
    </div>
  )
}
