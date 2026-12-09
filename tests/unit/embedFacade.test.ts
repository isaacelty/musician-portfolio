import { describe, expect, it } from 'vitest'
import { providerFor } from '@/lib/embeds'

describe('embed facade provider detection', () => {
  it('detects each streaming provider (AC-3.2.1)', () => {
    expect(providerFor('https://open.spotify.com/album/xyz?si=1')).toBe('spotify')
    expect(providerFor('https://youtube.com/watch?v=abc')).toBe('youtube')
    expect(providerFor('https://youtu.be/abc')).toBe('youtube')
    expect(providerFor('https://soundcloud.com/elty/track')).toBe('soundcloud')
    expect(providerFor('https://bandcamp.com/track')).toBe('bandcamp')
    expect(providerFor('https://music.apple.com/album/x')).toBe('applemusic')
    expect(providerFor('https://example.com')).toBeNull()
  })
})
