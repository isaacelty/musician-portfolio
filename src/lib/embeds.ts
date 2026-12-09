// Pure provider detection for embed facades (kept UI-free for testability)
export function providerFor(url: string): string | null {
  if (/open\.spotify\.com/.test(url)) return 'spotify'
  if (/youtube\.com|youtu\.be/.test(url)) return 'youtube'
  if (/soundcloud\.com/.test(url)) return 'soundcloud'
  if (/bandcamp\.com/.test(url)) return 'bandcamp'
  if (/music\.apple\.com/.test(url)) return 'applemusic'
  return null
}
