import Image from 'next/image'
import type { Metadata } from 'next'
import { getPayloadSafe } from '@/lib/payload'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'About',
  description: 'Bio, career highlights and awards of Elty The RP — producer and CMO at Natgas.',
  alternates: { canonical: '/about' },
}

type RichTextNode = { text?: string; type?: string; children?: RichTextNode[]; tag?: string }

function richTextToPlainText(node: RichTextNode): string {
  if (!node) return ''
  if (node.text) return node.text
  return (node.children ?? []).map(richTextToPlainText).join(node.type === 'listitem' ? '\n- ' : ' ')
}

type Bio = {
  shortBio: string
  longBio?: { root: RichTextNode } | null
  photo?: { url: string; alt?: string | null } | null
  timeline?: { year: string; highlight: string }[]
  awards?: { year: string; title: string; organization?: string | null }[]
}

export default async function AboutPage() {
  const payload = await getPayloadSafe()
  let bio: Bio | null = null
  if (payload) {
    try {
      const { docs } = await payload.find({ collection: 'bioContent', limit: 1 })
      bio = (docs[0] ?? null) as unknown as Bio | null
    } catch { /* render without DB data */ }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold sm:text-5xl">About</h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[2fr,3fr]">
        <div>
          {bio?.photo?.url ? (
            <Image
              src={bio.photo.url}
              alt={bio.photo.alt || 'Portrait of Elty The RP'}
              width={640}
              height={640}
              className="w-full rounded-card border border-border object-cover"
              priority={false}
            />
          ) : null}
          <p className="mt-4 text-muted">{bio?.shortBio}</p>
        </div>

        <div>
          {/* long bio — section omitted entirely when empty (AC-2.1.2) */}
          {bio?.longBio ? (
            <div className="prose prose-invert max-w-none text-foreground/90">
              {richTextToPlainText(bio.longBio.root)}
            </div>
          ) : null}

          {bio?.timeline && bio.timeline.length > 0 ? (
            <section aria-labelledby="timeline-heading" className="mt-12">
              <h2 id="timeline-heading" className="font-display text-2xl font-bold">
                Career highlights
              </h2>
              <ol className="mt-6 space-y-4 border-l border-border pl-6">
                {bio.timeline.map((t, i) => (
                  <li key={i} className="relative">
                    <span
                      aria-hidden
                      className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full bg-accent"
                    />
                    <p className="text-sm font-semibold text-accent-soft">{t.year}</p>
                    <p className="text-foreground/90">{t.highlight}</p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {bio?.awards && bio.awards.length > 0 ? (
            <section aria-labelledby="awards-heading" className="mt-12">
              <h2 id="awards-heading" className="font-display text-2xl font-bold">
                Awards
              </h2>
              <ul className="mt-6 space-y-2">
                {bio.awards.map((a, i) => (
                  <li key={i} className="text-foreground/90">
                    <span className="font-semibold">{a.title}</span>
                    {a.organization ? <span className="text-muted"> — {a.organization}</span> : null}
                    <span className="text-muted"> ({a.year})</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}
