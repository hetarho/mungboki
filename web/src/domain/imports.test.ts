import { describe, expect, it } from 'vitest'

const sources = import.meta.glob<string>(['./**/*.{ts,tsx}', '!./**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g

function staysInDomain(file: string, specifier: string): boolean {
  if (!specifier.startsWith('.')) return false
  return new URL(specifier, new URL(file, 'file:///domain/')).pathname.startsWith('/domain/')
}

describe('domain import rule (ARCH-7)', () => {
  it('imports nothing from outside the domain folder', () => {
    const outside = Object.entries(sources).flatMap(([file, source]) =>
      [...source.matchAll(SPECIFIER)]
        .filter(([, specifier]) => !staysInDomain(file, specifier))
        .map(([, specifier]) => `${file} -> ${specifier}`),
    )
    expect(Object.keys(sources)).not.toHaveLength(0)
    expect(outside).toEqual([])
  })
})
