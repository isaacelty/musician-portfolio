'use client'

import { useEffect, useState } from 'react'

import Link from 'next/link'

const KEY = 'consent'
const TTL = 60 * 60 * 24 * 182 // 6 months (AC-9.1.2)

type Consent = 'granted' | 'denied'

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { v: Consent; t: number }
    if (Date.now() - parsed.t > TTL * 1000) {
      localStorage.removeItem(KEY)
      return null
    }
    return parsed.v
  } catch {
    return null
  }
}

function writeConsent(v: Consent) {
  localStorage.setItem(KEY, JSON.stringify({ v, t: Date.now() }))
  document.dispatchEvent(new CustomEvent('consentchange', { detail: v }))
}

export function ConsentBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(readConsent() === null)
  }, [])

  const decide = (v: Consent) => {
    writeConsent(v)
    setShow(false)
    if (v === 'granted') {
      // load analytics now
      document.dispatchEvent(new CustomEvent('consentchange', { detail: 'granted' }))
    }
  }

  if (!show) return null

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface p-4 shadow-2xl"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">
          This site uses privacy-friendly analytics (Plausible) only, and third-party players load
          only when you click them. No tracking cookies before you agree.{' '}
          <Link href="/privacy" className="underline">
            Privacy policy
          </Link>
        </p>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => decide('denied')}
            className="rounded-md border border-border px-4 py-2 text-sm hover:bg-surface-2"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => decide('granted')}
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
