// @vitest-environment jsdom
import { statSync } from 'node:fs'
import { basename } from 'node:path'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { Artwork } from './Artwork.tsx'
import { ARTWORK_CONFIG } from './artworkConfig.ts'

afterEach(cleanup)

it.each([
  ['defaultDog', 'default-dog.webp'],
  ['homeHero', 'home-hero.webp'],
  ['historyEmpty', 'history-empty.webp'],
  ['earnedStamp', 'earned-stamp.webp'],
] as const)('resolves %s to a shipped raster file within the budget', (name, filename) => {
  render(<Artwork name={name} alt="강아지 삽화" />)

  const src = screen.getByRole('img', { name: '강아지 삽화' }).getAttribute('src')
  if (!src) throw new Error('Artwork has no source')
  expect(basename(src)).toBe(filename)
  const { size } = statSync(`src/assets/${filename}`)
  expect(size).toBeGreaterThan(0)
  expect(size).toBeLessThan(ARTWORK_CONFIG.maxBytes)
})
