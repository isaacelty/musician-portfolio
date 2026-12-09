'use client'

import { useMemo, useState, useTransition } from 'react'
import { ReleaseCard } from './ReleaseCard'

export type WorkItem = {
  id: number | string
  title: string
  slug: string
  releaseType: string
  role: string
  year: number
  genre?: string | null
  tags?: string[]
  label?: string | null
  cover?: { url: string; alt?: string | null } | null
}

// Filter + search with URL-persisted state (AC-3.1.2)
export function WorkBrowser({ items }: { items: WorkItem[] }) {
  const params = useMemo(
    () => new URLSearchParams(typeof window !== 'undefined' ? window.location.search : ''),
    [],
  )
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [type, setType] = useState(params.get('type') ?? '')
  const [genre, setGenre] = useState(params.get('genre') ?? '')
  const [year, setYear] = useState(params.get('year') ?? '')

  const genres = useMemo(() => [...new Set(items.map((i) => i.genre).filter(Boolean))] as string[], [items])
  const years = useMemo(() => [...new Set(items.map((i) => String(i.year)))].sort((a, b) => Number(b) - Number(a)), [items])
  const types = useMemo(() => [...new Set(items.map((i) => i.releaseType))], [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((i) => {
      if (type && i.releaseType !== type) return false
      if (genre && i.genre !== genre) return false
      if (year && String(i.year) !== year) return false
      if (q) {
        const hay = `${i.title} ${i.role} ${i.label ?? ''} ${i.genre ?? ''} ${(i.tags ?? []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [items, query, type, genre, year])

  // keep URL shareable (replaceState keeps back/forward sane)
  const [, startTransition] = useTransition()
  const onFilterChange = () => {
    startTransition(() => {
      const p = new URLSearchParams()
      if (query) p.set('q', query)
      if (type) p.set('type', type)
      if (genre) p.set('genre', genre)
      if (year) p.set('year', year)
      const qs = p.toString()
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
    })
  }

  return (
    <div>
      <form
        role="search"
        aria-label="Filter releases"
        onSubmit={(e) => {
          e.preventDefault()
          onFilterChange()
        }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <label className="lg:col-span-2">
          <span className="sr-only">Search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={onFilterChange}
            placeholder="Search titles, roles, tags…"
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus:border-accent"
          />
        </label>
        <label>
          <span className="sr-only">Type</span>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value)
              setTimeout(onFilterChange, 0)
            }}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">All types</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t.replace('_', ' ')}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Genre</span>
          <select
            value={genre}
            onChange={(e) => {
              setGenre(e.target.value)
              setTimeout(onFilterChange, 0)
            }}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Year</span>
          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value)
              setTimeout(onFilterChange, 0)
            }}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </form>

      <p aria-live="polite" className="mt-6 text-sm text-muted">
        {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(({ tags: _tags, ...r }) => (
          <ReleaseCard key={r.id} release={r} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-center text-muted">No matches — try clearing the filters.</p>
      )}
    </div>
  )
}
