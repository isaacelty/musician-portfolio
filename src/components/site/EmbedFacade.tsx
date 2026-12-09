'use client'

import { useState } from 'react'
import { providerFor as providerForUrl } from '@/lib/embeds'

const PROVIDERS: Record<string, { label: string; toEmbedUrl: (url: string) => string; note: string }> = {
  spotify: {
    label: 'Spotify',
    toEmbedUrl: (url) => `https://open.spotify.com/embed/${url.replace(/^https?:\/\/open\.spotify\.com\//, '').replace(/[?].*$/, '')}`,
    note: 'Spotify sets cookies when loaded.',
  },
  youtube: {
    label: 'YouTube',
    toEmbedUrl: (url) => {
      const id = url.match(/[?&]v=([\w-]+)|youtu\.be\/([\w-]+)/)?.slice(1).find(Boolean)
      return `https://www.youtube-nocookie.com/embed/${id ?? ''}`
    },
    note: 'YouTube (privacy-enhanced mode) sets cookies when loaded.',
  },
  soundcloud: {
    label: 'SoundCloud',
    toEmbedUrl: () => `https://w.soundcloud.com/player/?url=`,
    note: 'SoundCloud sets cookies when loaded.',
  },
  bandcamp: {
    label: 'Bandcamp',
    toEmbedUrl: (url) => url,
    note: 'Bandcamp sets cookies when loaded.',
  },
  applemusic: {
    label: 'Apple Music',
    toEmbedUrl: (url) => `https://embed.music.apple.com/${url.replace(/^https?:\/\/music\.apple\.com\//, '').split('?')[0]}`,
    note: 'Apple Music sets cookies when loaded.',
  },
}

export function providerFor(url: string): string | null {
  if (/open\.spotify\.com/.test(url)) return 'spotify'
  if (/youtube\.com|youtu\.be/.test(url)) return 'youtube'
  if (/soundcloud\.com/.test(url)) return 'soundcloud'
  if (/bandcamp\.com/.test(url)) return 'bandcamp'
  if (/music\.apple\.com/.test(url)) return 'applemusic'
  return null
}

// Privacy-friendly lazy embed: static facade, loads iframe only on click (AC-3.2.1)
export function EmbedFacade({ url, title }: { url: string; title: string }) {
  const [loaded, setLoaded] = useState(false)
  const providerKey = providerForUrl(url)
  const provider = providerKey ? PROVIDERS[providerKey] : null
  const embedUrl = provider ? provider.toEmbedUrl(url) : url

  if (loaded) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-lg border border-border">
        <iframe
          src={embedUrl}
          title={title}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className="h-full w-full"
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      aria-label={`Load ${provider?.label ?? 'embedded'} player for ${title}`}
      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-2"
    >
      <div className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white transition-transform group-hover:scale-110 motion-reduce:transform-none">
          <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <p className="mt-3 text-sm font-medium">{provider?.label ?? 'Listen'}</p>
        <p className="mx-auto mt-1 max-w-xs px-4 text-xs text-muted">{provider?.note}</p>
      </div>
    </button>
  )
}
