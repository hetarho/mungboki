import type { PhotoResizer } from '../domain/dog.ts'
import { DOG_CONFIG } from '../domain/dogConfig.ts'

/** The longer side capped at `maxPx`, proportions kept, never enlarged. */
export function downscaledSize(width: number, height: number, maxPx: number) {
  const scale = Math.min(1, maxPx / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

const unreadable = { ok: false, error: 'unreadable' } as const

/** Redraws a picked picture as a small JPEG data URL. */
export const resizePhoto: PhotoResizer = async (photo) => {
  try {
    const bitmap = await createImageBitmap(photo)
    const canvas = document.createElement('canvas')
    const { width, height } = downscaledSize(bitmap.width, bitmap.height, DOG_CONFIG.photoMaxPx)
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return unreadable
    // JPEG has no transparency: a see-through picture would otherwise turn black.
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()
    return { ok: true, value: canvas.toDataURL('image/jpeg', DOG_CONFIG.photoJpegQuality) }
  } catch {
    return unreadable
  }
}
