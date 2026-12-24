import { describe, expect, it } from 'vitest'
import { downscaledSize, resizePhoto } from './imageResize.ts'

describe('downscaledSize', () => {
  it.each([
    [4000, 3000, 512, 384],
    [3000, 4000, 384, 512],
    [300, 200, 300, 200],
    [512, 512, 512, 512],
    [10_000, 4, 512, 1],
  ])('%i × %i is saved as %i × %i', (width, height, savedWidth, savedHeight) => {
    expect(downscaledSize(width, height, 512)).toEqual({ width: savedWidth, height: savedHeight })
  })
})

describe('resizePhoto', () => {
  it('returns a typed failure when the picture cannot be decoded', async () => {
    // Node has no image decoder, so reading throws as it does for a broken file.
    expect(await resizePhoto(new Blob(['not a picture']))).toEqual({ ok: false, error: 'unreadable' })
  })
})
