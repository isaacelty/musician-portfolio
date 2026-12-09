// Provider-agnostic newsletter adapter (AC-8.3.1, AC-8.3.2)
export interface NewsletterProvider {
  name: string
  subscribe(email: string): Promise<{ id?: string }>
}

class ButtondownProvider implements NewsletterProvider {
  name = 'buttondown'
  async subscribe(email: string): Promise<{ id?: string }> {
    const key = process.env.BUTTONDOWN_API_KEY
    if (!key) throw new Error('BUTTONDOWN_API_KEY not set')
    const res = await fetch('https://api.buttondown.com/v1/subscribers', {
      method: 'POST',
      headers: { authorization: `Token ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ email_address: email }),
    })
    if (!res.ok && res.status !== 201 && res.status !== 400) {
      throw new Error(`buttondown error ${res.status}`)
    }
    const data = (await res.json().catch(() => ({}))) as { id?: string }
    return { id: data.id }
  }
}

class NullProvider implements NewsletterProvider {
  name = 'null'
  async subscribe(): Promise<{ id?: string }> {
    return {}
  }
}

export function getNewsletterProvider(): NewsletterProvider {
  switch (process.env.NEWSLETTER_PROVIDER) {
    case 'buttondown':
      return new ButtondownProvider()
    default:
      return new NullProvider()
  }
}

// Sync pending subscribers; called by cron route (AC-8.3.2)
export async function syncPendingSubscribers(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any,
  limit = 50,
): Promise<number> {
  const provider = getNewsletterProvider()
  if (provider.name === 'null') return 0
  const { docs } = await payload.find({
    collection: 'subscribers',
    where: { syncStatus: { equals: 'pending' } },
    limit,
  })
  let synced = 0
  for (const sub of docs) {
    try {
      const { id } = await provider.subscribe(sub.email)
      await payload.update({
        collection: 'subscribers',
        id: sub.id,
        data: { syncStatus: 'synced', providerId: id ?? null },
      })
      synced++
    } catch {
      await payload.update({
        collection: 'subscribers',
        id: sub.id,
        data: { syncStatus: 'failed' },
      })
    }
  }
  return synced
}
