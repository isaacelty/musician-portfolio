import type { Metadata } from 'next'
import { getPayloadSafe } from '@/lib/payload'
import { WorkBrowser, type WorkItem } from '@/components/site/WorkBrowser'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Music & Work',
  description: 'Releases, productions and credits of Elty The RP — filterable catalog.',
  alternates: { canonical: '/work' },
}

type WorkItemRaw = {
  id: string | number
  title: string
  slug: string
  releaseType: string
  role: string
  year: number
  genre?: string | null
  label?: string | null
  cover?: { url: string; alt?: string | null } | null
  tags?: { tag: string }[]
}

export default async function WorkPage() {
  const payload = await getPayloadSafe()
  let items: WorkItem[] = []

  if (payload) {
    try {
      const { docs } = await payload.find({
        collection: 'releases',
        where: { _status: { equals: 'published' } },
        limit: 200,
        sort: '-year',
      })
      items = (docs as unknown as WorkItemRaw[]).map((d): WorkItem => ({
        id: d.id,
        title: d.title,
        slug: d.slug,
        releaseType: d.releaseType,
        role: d.role,
        year: d.year,
        genre: d.genre,
        label: d.label,
        cover: d.cover,
        tags: (d.tags ?? []).map((t: { tag: string }) => t.tag),
      }))
    } catch { /* render empty list */ }
  }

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
