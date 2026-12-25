// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { Artwork } from './Artwork.tsx'
import { ARTWORK_CONFIG } from './artworkConfig.ts'

const inlineArtwork = import.meta.glob<string>('../assets/*.webp', {
  eager: true,
  query: '?inline',
  import: 'default',
})

afterEach(cleanup)

it.each([
  ['defaultDog', 'default-dog.webp'],
  ['homeHero', 'home-hero.webp'],
  ['locationHelp', 'location-help.webp'],
  ['historyEmpty', 'history-empty.webp'],
  ['earnedStamp', 'earned-stamp.webp'],
  ['resultGoalMet', 'result-goal-met.webp'],
  ['resultShortWalk', 'result-short-walk.webp'],
  ['resultStampEarned', 'result-stamp-earned.webp'],
  ['setupWelcome', 'setup-welcome.webp'],
  ['walkFinding', 'walk-finding.webp'],
  ['walkReady', 'walk-ready.webp'],
] as const)('resolves %s to a shipped raster file within the budget', (name, filename) => {
  render(<Artwork name={name} alt="강아지 삽화" />)

  const src = screen.getByRole('img', { name: '강아지 삽화' }).getAttribute('src')
  expect(src?.split('/').at(-1)).toBe(filename)

  const [mediaType, base64] = (inlineArtwork[`../assets/${filename}`] ?? '').split(',')
  expect(mediaType).toBe('data:image/webp;base64')
  const size = atob(base64).length
  expect(size).toBeGreaterThan(0)
  expect(size).toBeLessThan(ARTWORK_CONFIG.maxBytes)
})
