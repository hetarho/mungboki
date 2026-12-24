import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepScreenAwake } from './wakeLock.ts'

afterEach(() => vi.unstubAllGlobals())

describe('screen wake lock', () => {
  it('is taken again when the page returns, and released when no longer needed', async () => {
    const release = vi.fn(async () => {})
    const request = vi.fn(async () => ({ release }))
    const page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
    vi.stubGlobal('navigator', { wakeLock: { request } })
    vi.stubGlobal('document', page)
    const change = async (state: string) => {
      page.visibilityState = state
      page.dispatchEvent(new Event('visibilitychange'))
      await Promise.resolve()
    }

    const stop = keepScreenAwake()
    await change('hidden')
    await change('visible')
    expect(request).toHaveBeenCalledTimes(2)
    stop()
    expect(release).toHaveBeenCalledTimes(1)
    await change('visible')
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('does nothing where the browser has no wake lock or refuses it', async () => {
    vi.stubGlobal('navigator', {})
    expect(() => keepScreenAwake()()).not.toThrow()

    const request = vi.fn(async () => Promise.reject(new Error('low battery')))
    vi.stubGlobal('navigator', { wakeLock: { request } })
    vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }))
    const stop = keepScreenAwake()
    await Promise.resolve()
    expect(() => stop()).not.toThrow()
  })
})
