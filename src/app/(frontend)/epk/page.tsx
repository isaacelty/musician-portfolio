import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayloadSafe } from '@/lib/payload'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'EPK / Press Kit',
  description: 'Downloadable bio, photos, one-sheet and tech rider for Elty The RP.',
  alternates: { canonical: '/epk' },
}

const KIND_LABELS: Record<string, string> = {
  onesheet: 'One-sheet (PDF)',
  photos_zip: 'Hi-res photos (ZIP)',
  logo: 'Logo pack',
  tech_rider: 'Tech rider',
  bio_pdf: 'Bio (PDF)',
}

export default async function EpkPage() {
  const payload = await getPayloadSafe()
  let assets: unknown[] = []
  let quotes: unknown[] = []
  if (payload) {
    try {
      const [a, q] = await Promise.all([
        payload.find({ collection: 'epkAssets', where: { _status: { equals: 'published' } }, limit: 50 }),
        payload.find({ collection: 'pressQuotes', where: { _status: { equals: 'published' } }, limit: 20, sort: 'sortOrder' }),
      ])
      assets = a.docs
      quotes = q.docs
    } catch { /* render without DB data */ }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold sm:text-5xl">EPK / Press Kit</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Everything press and promoters need, in one place. For interview requests use the{' '}
        <Link href="/contact" className="text-accent-soft underline">
          contact form
        </Link>
        .
      </p>

      {assets.length > 0 && (
        <section aria-labelledby="downloads-heading" className="mt-10">
          <h2 id="downloads-heading" className="font-display text-2xl font-bold">
            Downloads
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {assets.map((a: any) => (
              <li key={a.id} className="rounded-card border border-border bg-surface p-5">
                <p className="font-semibold">{KIND_LABELS[a.kind] ?? a.kind}</p>
                <p className="mt-1 text-sm text-muted">{a.notes}</p>
                {a.file?.url && (
                  <a
                    href={a.file.url}
                    download
                    className="mt-3 inline-block rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
                  >
                    Download
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {quotes.length > 0 && (
        <section aria-labelledby="press-quotes-heading" className="mt-16">
          <h2 id="press-quotes-heading" className="font-display text-2xl font-bold">
            Press quotes
          </h2>
          <ul className="mt-6 space-y-4">
            {quotes.map((q: any) => (
              <li key={q.id} className="rounded-card border border-border p-6">
                <blockquote className="text-foreground/90">“{q.quote}”</blockquote>
                <p className="mt-3 text-sm text-muted">
                  — {q.sourceName}
                  {q.sourceUrl ? (
                    <>
                      {' '}
                      ·{' '}
                      <a href={q.sourceUrl} target="_blank" rel="noopener" className="text-accent-soft underline">
                        source
                      </a>
                    </>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
