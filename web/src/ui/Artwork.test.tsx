// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Artwork, type ArtworkName } from './Artwork.tsx'
import styles from './Artwork.module.css'
import { ARTWORK_CONFIG } from './artworkConfig.ts'

afterEach(cleanup)

const names: ArtworkName[] = ['dogAvatar', 'dogWalking', 'logo']

/** Every artwork file as a base64 data URL, keyed by path. */
const files = import.meta.glob<string>('../assets/*', {
  query: '?inline',
  import: 'default',
  eager: true,
})

function byteLength(dataUrl: string): number {
  return atob(dataUrl.slice(dataUrl.indexOf(',') + 1)).length
}

describe('Artwork', () => {
  it.each(names)('draws %s as an ink layer and a primary layer', (name) => {
    render(<Artwork name={name} label="그림" />)
    const picture = screen.getByRole('img', { name: '그림' })
    expect(picture.classList).toContain(styles[name])
    const [ink, primary, ...rest] = picture.children
    expect(ink.classList).toContain(styles.ink)
    expect(primary.classList).toContain(styles.primary)
    expect(rest).toHaveLength(0)
  })

  it('has a line and an accent file for each name, all within the size limit', () => {
    expect(Object.keys(files).sort()).toEqual(
      names.flatMap((name) => [`../assets/${name}.accent.png`, `../assets/${name}.line.png`]).sort(),
    )
    for (const [path, dataUrl] of Object.entries(files)) {
      expect(dataUrl, path).toMatch(/^data:image\/png;base64,/)
      expect(byteLength(dataUrl), path).toBeGreaterThan(0)
      expect(byteLength(dataUrl), path).toBeLessThan(ARTWORK_CONFIG.maxBytes)
    }
  })
})
