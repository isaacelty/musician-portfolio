import { describe, expect, it } from 'vitest'
import { toCsv } from '@/lib/csv'

describe('toCsv', () => {
  it('serializes columns and rows', () => {
    const csv = toCsv(
      [
        { name: 'Ann', email: 'ann@example.com', note: 'hi' },
        { name: 'Bo', email: 'bo@example.com', note: undefined },
      ],
      ['name', 'email', 'note'],
    )
    const lines = csv.trim().split('\n')
    expect(lines[0]).toBe('name,email,note')
    expect(lines[1]).toBe('Ann,ann@example.com,hi')
    expect(lines[2]).toBe('Bo,bo@example.com,')
  })

  it('escapes quotes, commas and newlines (AC-8.2.1)', () => {
    const csv = toCsv([{ msg: 'he said "hi, there"\nbye' }], ['msg'])
    expect(csv).toContain('"he said ""hi, there""\nbye"')
  })
})
