import type { Metadata } from 'next'
import Script from 'next/script'
import { ContactForm } from '@/components/forms/ContactForm'
import { NewsletterForm } from '@/components/forms/NewsletterForm'

export const metadata: Metadata = {
  title: 'Contact & Booking',
  description: 'Booking, collaboration, press and licensing inquiries for Elty The RP.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold sm:text-5xl">Contact</h1>
      <p className="mt-4 text-muted">
        Booking, collaborations, press and licensing. Expect a reply within 48 hours.
      </p>
      <div className="mt-10">
        <ContactForm />
      </div>
      <div className="mt-16 border-t border-border/60 pt-10">
        <h2 className="font-display text-2xl font-bold">Newsletter</h2>
        <p className="mt-2 text-sm text-muted">Occasional drops, no spam, unsubscribe anytime.</p>
        <div className="mt-4">
          <NewsletterForm />
        </div>
      </div>
      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? (
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" async defer />
      ) : null}
    </div>
  )
}
