import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '@/lib/payload'
import { Fragment } from 'react'

export const revalidate = 3600

// Legal / generic pages rendered from the `pages` collection (AC-9.1.3)
async function getPage(slug: string) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
  })
  return docs[0] as any
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = await getPage(slug)
  if (!page) return {}
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription ?? undefined,
    alternates: { canonical: `/${slug}` },
  }
}

function richTextToHtml(node: any, key = 0): React.ReactNode {
  if (!node) return null
  if (node.text) return <span key={key}>{node.text}</span>
  const children = (node.children ?? []).map((c: any, i: number) => richTextToHtml(c, i))
  switch (node.type) {
    case 'paragraph':
      return <p key={key} className="mt-4 text-foreground/90">{children}</p>
    case 'heading': {
      const Tag = (node.tag ?? 'h2') as 'h2'
      return (
        <Tag key={key} className="font-display mt-8 text-2xl font-bold">
          {children}
        </Tag>
      )
    }
    case 'list':
      return (
        <ul key={key} className="mt-4 list-disc space-y-1 pl-6 text-foreground/90">
          {children}
        </ul>
      )
    case 'listitem':
      return <li key={key}>{children}</li>
    default:
      return <Fragment key={key}>{children}</Fragment>
  }
}

export default async function StaticPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = await getPage(slug)
  if (!page) notFound()

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold">{page.title}</h1>
      {page.lastUpdated && (
        <p className="mt-2 text-sm text-muted">Last updated: {new Date(page.lastUpdated).toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      )}
      <div>{richTextToHtml(page.content?.root)}</div>
    </div>
  )
}
