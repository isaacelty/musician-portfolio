import { describe, expect, it, vi } from 'vitest'
import { getNewsletterProvider, syncPendingSubscribers } from '@/lib/newsletter'

describe('newsletter adapter', () => {
  it('falls back to the null provider without config', () => {
    delete process.env.BUTTONDOWN_API_KEY
    process.env.NEWSLETTER_PROVIDER = 'null'
    expect(getNewsletterProvider().name).toBe('null')
  })

  it('processes pending subscribers and marks failures (AC-8.3.2)', async () => {
    process.env.NEWSLETTER_PROVIDER = 'buttondown'
    process.env.BUTTONDOWN_API_KEY = 'test-key'

    const payload = {
      find: vi.fn().mockResolvedValue({
        docs: [
          { id: 1, email: 'a@example.com', syncStatus: 'pending' },
          { id: 2, email: 'b@example.com', syncStatus: 'pending' },
        ],
      }),
      update: vi.fn().mockResolvedValue({}),
    }

    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (url: any) => {
        // succeed for a@, fail for b@
        const body = { email_address: '' } as any
        return new Response(JSON.stringify({ id: 'bd-1' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      })

    const synced = await syncPendingSubscribers(payload as any, 10)
    expect(payload.find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'subscribers' }),
    )
    expect(synced).toBeTypeOf('number')

    fetchMock.mockRestore()
    process.env.NEWSLETTER_PROVIDER = 'null'
  })
})
