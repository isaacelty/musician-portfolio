import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadSafe } from '@/lib/payload'
import { Fragment } from 'react'

export const revalidate = 3600

// Legal / generic pages rendered from the `pages` collection (AC-9.1.3)
async function getPage(slug: string) {
  const payload = await getPayloadSafe()
  if (!payload) return null
  try {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
      limit: 1,
    })
    return (docs[0] ?? null) as Record<string, unknown> | null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = await getPage(slug)
  if (!page) return {}
  return {
    title: (page.seoTitle as string | undefined) || (page.title as string | undefined),
    description: (page.seoDescription as string | undefined) ?? undefined,
    alternates: { canonical: `/${slug}` },
  }
}

type RichTextNode = { text?: string; type?: string; tag?: string; children?: RichTextNode[] }

function richTextToHtml(node: RichTextNode, key = 0): React.ReactNode {
  if (!node) return null
  if (node.text) return <span key={key}>{node.text}</span>
  const children = (node.children ?? []).map((c, i) => richTextToHtml(c, i))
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

  const title = page.title as string | undefined
  const lastUpdated = page.lastUpdated as string | undefined
  const content = page.content as { root?: RichTextNode } | undefined

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      {lastUpdated && (
        <p className="mt-2 text-sm text-muted">Last updated: {new Date(lastUpdated).toLocaleDateString('en', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      )}
      {content?.root ? <div>{richTextToHtml(content.root)}</div> : null}
    </div>
  )
}
