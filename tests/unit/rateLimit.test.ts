import { describe, expect, it } from 'vitest'
import { rateLimit, hashIp } from '@/lib/rateLimit'

describe('rateLimit', () => {
  it('allows up to the limit within the window', () => {
    const key = `test-${Math.random()}`
    for (let i = 0; i < 5; i++) {
      expect(rateLimit({ key, limit: 5, windowMs: 10_000 }).ok).toBe(true)
    }
  })

  it('blocks past the limit with retryAfter', () => {
    const key = `test2-${Math.random()}`
    for (let i = 0; i < 5; i++) rateLimit({ key, limit: 5, windowMs: 10_000 })
    const result = rateLimit({ key, limit: 5, windowMs: 10_000 })
    expect(result.ok).toBe(false)
    expect(result.retryAfter).toBeGreaterThan(0)
    expect(result.retryAfter).toBeLessThanOrEqual(10)
  })

  it('hashes IPs deterministically and non-reversibly', () => {
    const a = hashIp('1.2.3.4')
    expect(a).toBe(hashIp('1.2.3.4'))
    expect(a).not.toMatch(/1\.2\.3\.4/)
    expect(a).toHaveLength(32)
  })
})
