import Link from 'next/link'
import Image from 'next/image'

export type ReleaseCardData = {
  id: number | string
  title: string
  slug: string
  releaseType: string
  role: string
  year: number
  genre?: string | null
  cover?: { url: string; alt?: string | null; width?: number; height?: number } | null
}

export function ReleaseCard({ release }: { release: ReleaseCardData }) {
  return (
    <Link
      href={`/work/${release.slug}`}
      className="group block overflow-hidden rounded-card border border-border bg-surface transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-square bg-surface-2">
        {release.cover?.url ? (
          <Image
            src={release.cover.url}
            alt={release.cover.alt || `${release.title} cover art`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div aria-hidden className="flex h-full items-center justify-center text-4xl">♪</div>
        )}
      </div>
      <div className="p-4">
        <p className="font-display font-semibold">{release.title}</p>
        <p className="mt-1 text-sm text-muted">
          {release.role} · {release.year}
        </p>
        <p className="mt-1 text-xs uppercase tracking-wide text-muted/70">{release.releaseType.replace('_', ' ')}</p>
      </div>
    </Link>
  )
}
