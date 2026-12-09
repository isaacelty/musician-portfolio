'use client'

import { useEffect } from 'react'

// Plausible loads ONLY after consent (AC-9.1.1)
export function Analytics() {
  useEffect(() => {
    const inject = () => {
      if (document.getElementById('plausible-script')) return
      const s = document.createElement('script')
      s.id = 'plausible-script'
      s.src = 'https://plausible.io/js/script.js'
      s.defer = true
      s.setAttribute('data-domain', process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || '')
      document.head.appendChild(s)
    }
    const remove = () => {
      document.getElementById('plausible-script')?.remove()
    }
    const onChange = (e: Event) => {
      const v = (e as CustomEvent<string>).detail
      if (v === 'granted') inject()
      else remove()
    }
    try {
      const raw = localStorage.getItem('consent')
      if (raw && JSON.parse(raw).v === 'granted') inject()
    } catch {
      /* no consent yet */
    }
    document.addEventListener('consentchange', onChange)
    return () => document.removeEventListener('consentchange', onChange)
  }, [])

  return null
}
