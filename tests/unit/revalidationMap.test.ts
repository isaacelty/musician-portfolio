import { describe, expect, it } from 'vitest'
import { routesForCollection } from '@/payload/revalidation'

describe('revalidation map', () => {
  it('revalidates the work index and sitemap for releases', () => {
    const routes = routesForCollection('releases')
    expect(routes).toContain('/work')
    expect(routes).toContain('/sitemap.xml')
  })

  it('includes the release detail route when a slug is present', () => {
    const routes = routesForCollection('releases', { slug: 'gasoline-dreams' })
    expect(routes[0]).toBe('/work/gasoline-dreams')
  })

  it('maps pages to their slug route', () => {
    const routes = routesForCollection('pages', { slug: 'privacy' })
    expect(routes[0]).toBe('/privacy')
  })

  it('returns empty routes for unknown collections', () => {
    expect(routesForCollection('unknown')).toEqual([])
  })
})
