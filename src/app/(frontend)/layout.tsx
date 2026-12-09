import type { Metadata } from 'next'
import './globals.css'
import { getSiteSettings } from '@/lib/site'
import { inter, grotesk } from '@/fonts'
import { Nav } from '@/components/site/Nav'
import { Footer } from '@/components/site/Footer'
import { ConsentBanner } from '@/components/site/ConsentBanner'
import { Analytics } from '@/components/site/Analytics'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: {
      default: `${settings?.siteName ?? 'Elty The RP'} — ${settings?.tagline ?? 'Producer'}`,
      template: `%s | ${settings?.siteName ?? 'Elty The RP'}`,
    },
    description:
      settings?.seoDefaults?.description ??
      'Official portfolio of Elty The RP — producer and CMO at Natgas. Music, credits, press and booking.',
    openGraph: {
      type: 'website',
      siteName: settings?.siteName ?? 'Elty The RP',
      images: settings?.seoDefaults?.ogImage?.url ? [settings.seoDefaults.ogImage.url] : undefined,
    },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: '/' },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings()
  const themeStyle = settings?.themeTokens
    ? `:root{--accent:${settings.themeTokens.accent || '#7c3aed'};}`
    : undefined

  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} dark`} data-theme="dark">
      <head>
        <style id="theme-override" dangerouslySetInnerHTML={{ __html: themeStyle ?? '' }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <Nav settings={settings} />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <ConsentBanner />
        <Analytics />
      </body>
    </html>
  )
}
