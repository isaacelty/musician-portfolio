import Link from 'next/link'
import { getPayloadSafe } from '@/lib/payload'
import { getSiteSettings } from '@/lib/site'
import { ReleaseCard, type ReleaseCardData } from '@/components/site/ReleaseCard'

export const revalidate = 3600

type PressQuote = { id: string | number; quote: string; sourceName: string }

export default async function HomePage() {
  const settings = await getSiteSettings()
  const payload = await getPayloadSafe()

  let cards: ReleaseCardData[] = []
  let quotes: PressQuote[] = []

  if (payload) {
    try {
      const [{ docs: featured }, { docs: latest }, { docs: fetchedQuotes }] = await Promise.all([
        payload.find({
          collection: 'releases',
          where: { and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }] },
          limit: 3,
          sort: '-year',
        }),
        payload.find({
          collection: 'releases',
          where: { _status: { equals: 'published' } },
          limit: 6,
          sort: '-year',
        }),
        payload.find({
          collection: 'pressQuotes',
          where: { _status: { equals: 'published' } },
          limit: 3,
          sort: 'sortOrder',
        }),
      ])
      cards = (featured.length ? featured : latest) as unknown as ReleaseCardData[]
      quotes = fetchedQuotes as unknown as PressQuote[]
    } catch {
      // DB query failed — render page without dynamic content
    }
  }

  return (
    <>
      {/* HERO (AC-1.1.x) */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_20%,var(--accent)/25,transparent)]"
        />
        <div className="mx-auto flex max-w-6xl flex-col items-start px-4 py-24 sm:py-32">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-soft">
            {settings?.tagline}
          </p>
          <h1 className="font-display mt-4 text-5xl font-bold sm:text-7xl">
            {settings?.ownerName ?? 'Elty The RP'}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Records that move culture. Production, sound and strategy from the Natgas corner of the
            game.
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              href="/work"
              className="rounded-md bg-accent px-6 py-3 font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Hear the work
            </Link>
            <Link
              href="/contact"
              className="rounded-md border border-border px-6 py-3 font-semibold transition-colors hover:bg-surface-2"
            >
              Book me
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED WORK (AC-1.2.1) */}
      {cards.length > 0 && (
        <section aria-labelledby="featured-heading" className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex items-baseline justify-between">
            <h2 id="featured-heading" className="font-display text-3xl font-bold">
              Featured work
            </h2>
            <Link href="/work" className="text-sm text-accent-soft hover:underline">
              All releases →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((r) => (
              <div key={r.id} className="reveal">
                <ReleaseCard release={r} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PRESS QUOTES (AC-1.2.1) */}
      {quotes.length > 0 && (
        <section aria-labelledby="press-heading" className="border-y border-border/60 bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 id="press-heading" className="font-display text-2xl font-bold">
              Press
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {quotes.map((q) => (
                <blockquote key={q.id} className="rounded-card border border-border bg-background p-6">
                  <p className="text-foreground/90">&ldquo;{q.quote}&rdquo;</p>
                  <footer className="mt-4 text-sm text-muted">— {q.sourceName}</footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT CTA (AC-1.2.1) */}
      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="font-display text-3xl font-bold">Got a record that needs a heartbeat?</h2>
        <p className="mx-auto mt-4 max-w-md text-muted">
          Booking, collaborations, press and licensing — all through one form.
        </p>
        <Link
          href="/contact"
          className="mt-8 inline-block rounded-md bg-accent px-8 py-3 font-semibold text-white hover:bg-accent-strong"
        >
          Get in touch
        </Link>
      </section>
    </>
  )
}
