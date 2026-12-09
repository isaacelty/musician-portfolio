import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayloadSafe } from '@/lib/payload'
import { EmbedFacade } from '@/components/site/EmbedFacade'
import { WaveformPlayer } from '@/components/site/WaveformPlayer'
import { ReleaseCard, type ReleaseCardData } from '@/components/site/ReleaseCard'

export const revalidate = 3600

async function getRelease(slug: string) {
  const payload = await getPayloadSafe()
  if (!payload) return null
  try {
    const { docs } = await payload.find({
      collection: 'releases',
      where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
      limit: 1,
    })
    return (docs[0] ?? null) as Record<string, unknown> | null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const raw = await getRelease(slug)
  if (!raw) return {}
  type ReleaseMeta = { seoTitle?: string; title?: string; seoDescription?: string; year?: number; role?: string; label?: string; slug?: string; cover?: { url: string } | null }
  const r = raw as unknown as ReleaseMeta
  const title = r.seoTitle || r.title
  const description =
    r.seoDescription ||
    `${r.title ?? ''} (${r.year ?? ''}) — ${r.role ?? ''}${r.label ? `, ${r.label}` : ''}.`
  return {
    title,
    description,
    alternates: { canonical: `/work/${r.slug}` },
    openGraph: {
      title,
      description,
      images: r.cover?.url ? [r.cover.url] : undefined,
    },
  }
}

export default async function ReleasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const releaseRaw = await getRelease(slug)
  if (!releaseRaw) notFound()

  type Release = {
    id: string | number; slug: string; title: string; year: number; role: string
    releaseType: string; label?: string; genre?: string
    cover?: { url: string; alt?: string | null } | null
    audioPreview?: { url: string; waveformPeaks?: number[] | null } | null
    spotifyUrl?: string; youtubeUrl?: string; soundcloudUrl?: string
    appleMusicUrl?: string; bandcampUrl?: string
    tags?: { tag: string }[]
    seoTitle?: string; seoDescription?: string
  }
  const release = releaseRaw as unknown as Release

  const payload = await getPayloadSafe()
  let related: ReleaseCardData[] = []
  if (payload) {
    try {
      const { docs } = await payload.find({
        collection: 'releases',
        where: { and: [{ _status: { equals: 'published' } }, { id: { not_equals: release.id } }] },
        limit: 3,
        sort: '-year',
      })
      related = docs as unknown as ReleaseCardData[]
    } catch { /* non-critical */ }
  }

  const embeds: { label: string; url: string }[] = []
  if (release.spotifyUrl) embeds.push({ label: 'Spotify', url: release.spotifyUrl })
  if (release.youtubeUrl) embeds.push({ label: 'YouTube', url: release.youtubeUrl })
  if (release.soundcloudUrl) embeds.push({ label: 'SoundCloud', url: release.soundcloudUrl })
  if (release.appleMusicUrl) embeds.push({ label: 'Apple Music', url: release.appleMusicUrl })
  if (release.bandcampUrl) embeds.push({ label: 'Bandcamp', url: release.bandcampUrl })

  // JSON-LD (AC-11.1.2)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': release.releaseType === 'album' ? 'MusicAlbum' : 'MusicRecording',
    name: release.title,
    datePublished: String(release.year),
    byArtist: { '@type': 'MusicGroup', name: 'Elty The RP' },
    ...(release.label ? { recordLabel: { '@type': 'Organization', name: release.label } } : {}),
    ...(release.genre ? { genre: release.genre } : {}),
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb">
        <Link href="/work" className="text-sm text-accent-soft hover:underline">
          ← All work
        </Link>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[2fr,3fr]">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-card border border-border bg-surface-2">
            {release.cover?.url ? (
              <Image
                src={release.cover.url}
                alt={release.cover.alt || `${release.title} cover art`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            ) : null}
          </div>
          <dl className="mt-6 space-y-2 text-sm">
            {[
              ['Role', release.role],
              ['Type', release.releaseType?.replace('_', ' ')],
              ['Year', release.year],
              ['Label', release.label],
              ['Genre', release.genre],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-border/50 pb-2">
                  <dt className="text-muted">{k}</dt>
                  <dd>{v as string}</dd>
                </div>
              ))}
          </dl>
          {release.tags?.length ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tags">
              {release.tags.map((t: { tag: string }) => (
                <li key={t.tag} className="rounded-full border border-border px-3 py-1 text-xs text-muted">
                  {t.tag}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <h1 className="font-display text-4xl font-bold">{release.title}</h1>

          {release.audioPreview?.url ? (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">Preview</h2>
              <WaveformPlayer
                src={release.audioPreview.url}
                peaks={release.audioPreview.waveformPeaks}
                title={release.title}
              />
            </div>
          ) : null}

          {embeds.map((e) => (
            <section key={e.label} className="mt-6" aria-label={`${e.label} player`}>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{e.label}</h2>
              <EmbedFacade url={e.url} title={`${release.title} on ${e.label}`} />
            </section>
          ))}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-16">
          <h2 id="related-heading" className="font-display text-2xl font-bold">
            More work
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ReleaseCard key={r.id} release={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
