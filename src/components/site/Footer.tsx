import Link from 'next/link'
import type { SiteSettings } from '@/lib/site'

export function Footer({ settings }: { settings: SiteSettings | null }) {
  const socials = settings?.socials ?? []
  return (
    <footer className="border-t border-border/60 bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg font-bold">{settings?.siteName}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">{settings?.footer?.blurb}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Elsewhere</h2>
          <ul className="mt-3 space-y-2">
            {socials.map((s) => (
              <li key={s.platform}>
                <a
                  href={s.url}
                  rel="me noopener"
                  target="_blank"
                  className="text-sm text-foreground/80 hover:text-foreground"
                >
                  {s.platform}
                </a>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="text-sm text-foreground/80 hover:text-foreground">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-sm text-foreground/80 hover:text-foreground">
                Terms
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Booking</h2>
          <p className="mt-3 text-sm text-muted">
            {settings?.footer?.contactEmail ? (
              <a href={`mailto:${settings.footer.contactEmail}`} className="text-foreground/80 hover:text-foreground">
                {settings.footer.contactEmail}
              </a>
            ) : (
              <Link href="/contact" className="text-foreground/80 hover:text-foreground">
                Contact form
              </Link>
            )}
          </p>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted">
        {settings?.footer?.copyright}
      </div>
    </footer>
  )
}
