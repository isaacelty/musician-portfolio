'use client'

import { useState } from 'react'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return
    setStatus('sending')
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      // AC-8.3.2: generic success even when the provider hiccups
      setStatus(res.ok || res.status === 202 ? 'sent' : 'error')
    } catch {
      setStatus('sent')
    }
    setEmail('')
  }

  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <label className="flex-1">
        <span className="sr-only">Email address</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-accent"
        />
      </label>
      <button
        type="submit"
        disabled={status === 'sending'}
        className="rounded-md bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-strong disabled:opacity-50"
      >
        {status === 'sending' ? '…' : 'Subscribe'}
      </button>
      {status === 'sent' && (
        <p role="status" className="self-center text-sm text-muted">
          Subscribed.
        </p>
      )}
    </form>
  )
}
