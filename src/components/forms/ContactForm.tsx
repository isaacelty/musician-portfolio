'use client'

import { useState } from 'react'

type Values = {
  name: string
  email: string
  type: 'booking' | 'collab' | 'press' | 'licensing' | 'other'
  subject: string
  message: string
  turnstileToken: string
}

type FieldErrors = Partial<Record<keyof Values, string>>

const INITIAL: Values = { name: '', email: '', type: 'booking', subject: '', message: '', turnstileToken: '' }

// Shared client-side mirror of the Zod schema in /api/contact
function validate(v: Values): FieldErrors {
  const errs: FieldErrors = {}
  if (v.name.trim().length < 2) errs.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errs.email = 'Please enter a valid email.'
  if (v.message.trim().length < 20) errs.message = 'Please describe your inquiry (at least 20 characters).'
  return errs
}

export function ContactForm() {
  const [values, setValues] = useState<Values>(INITIAL)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [serverError, setServerError] = useState('')

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setStatus('sending')
    setServerError('')
    try {
      const token =
        (window as Window & { turnstile?: { getResponse?: () => string } }).turnstile?.getResponse?.() ||
        document.querySelector<HTMLInputElement>('input[name="cf-turnstile-response"]')?.value ||
        ''
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...values, turnstileToken: token }),
      })
      if (res.ok) {
        setStatus('sent')
        setValues(INITIAL)
      } else if (res.status === 429) {
        setStatus('error')
        setServerError('Too many messages from your network. Please try again in a few minutes.')
      } else {
        const body = await res.json().catch(() => null)
        setStatus('error')
        setServerError(body?.error ?? 'Something went wrong. Please try again.')
      }
    } catch {
      setStatus('error')
      setServerError('Network error. Please try again.')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-card border border-accent/40 bg-accent/10 p-8 text-center">
        <p className="font-display text-xl font-bold">Message sent. Thank you.</p>
        <p className="mt-2 text-sm text-muted">You&apos;ll hear back within 48 hours.</p>
      </div>
    )
  }

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">Name *</span>
          <input
            required
            value={values.name}
            onChange={set('name')}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'err-name' : undefined}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-accent"
          />
          {errors.name && (
            <p id="err-name" role="alert" className="mt-1 text-xs text-red-400">
              {errors.name}
            </p>
          )}
        </label>
        <label className="block">
          <span className="text-sm font-medium">Email *</span>
          <input
            required
            type="email"
            value={values.email}
            onChange={set('email')}
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'err-email' : undefined}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-accent"
          />
          {errors.email && (
            <p id="err-email" role="alert" className="mt-1 text-xs text-red-400">
              {errors.email}
            </p>
          )}
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium">Inquiry type *</span>
        <select
          value={values.type}
          onChange={set('type')}
          className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="booking">Booking</option>
          <option value="collab">Collaboration</option>
          <option value="press">Press</option>
          <option value="licensing">Licensing</option>
          <option value="other">Other</option>
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium">Subject</span>
        <input
          value={values.subject}
          onChange={set('subject')}
          className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-accent"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Message *</span>
        <textarea
          required
          rows={6}
          value={values.message}
          onChange={set('message')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'err-message' : undefined}
          className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-accent"
        />
        {errors.message && (
          <p id="err-message" role="alert" className="mt-1 text-xs text-red-400">
            {errors.message}
          </p>
        )}
      </label>

      {siteKey && (
        <div className="cf-turnstile" data-sitekey={siteKey} data-theme="dark" />
      )}

      {status === 'error' && serverError && (
        <p role="alert" className="text-sm text-red-400">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="rounded-md bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-strong disabled:opacity-50"
      >
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}
