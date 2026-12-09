import { describe, expect, it } from 'vitest'
import { signPreview, verifyPreview } from '@/lib/preview'

describe('preview signing', () => {
  it('round-trips a valid token (AC-10.2.1)', () => {
    const token = signPreview('releases', 42)
    expect(verifyPreview('releases', 42, token)).toBe(true)
  })

  it('rejects tampered tokens and wrong targets', () => {
    const token = signPreview('releases', 42)
    expect(verifyPreview('releases', 43, token)).toBe(false)
    expect(verifyPreview('pages', 42, token)).toBe(false)
    expect(verifyPreview('releases', 42, 'deadbeef')).toBe(false)
  })
})
