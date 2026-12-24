import { afterEach, describe, expect, it, vi } from 'vitest'
import { geolocationSource } from './geolocationSource.ts'

afterEach(() => vi.unstubAllGlobals())

describe('geolocation source', () => {
  it('reports readings and failures by kind, and stops the watch', () => {
    const clearWatch = vi.fn()
    let succeed: PositionCallback = () => {}
    let fail: PositionErrorCallback = () => {}
    const watchPosition = vi.fn((success: PositionCallback, error: PositionErrorCallback) => {
      succeed = success
      fail = error
      return 7
    })
    vi.stubGlobal('navigator', { geolocation: { watchPosition, clearWatch } })
    const onReading = vi.fn()

    const stop = geolocationSource.watch(onReading)
    succeed({ coords: { latitude: 37.5, longitude: 127, accuracy: 9 }, timestamp: 5 } as GeolocationPosition)
    for (const code of [1, 2, 3]) fail({ code } as GeolocationPositionError)
    stop()

    expect(onReading.mock.calls.map(([reading]) => reading)).toEqual([
      { ok: true, value: { latitude: 37.5, longitude: 127, accuracyMeters: 9, timestamp: 5 } },
      { ok: false, error: 'denied' },
      { ok: false, error: 'unavailable' },
      { ok: false, error: 'unavailable' },
    ])
    expect(watchPosition.mock.calls[0]).toContainEqual({ enableHighAccuracy: true })
    expect(clearWatch).toHaveBeenCalledWith(7)
  })

  it('reports a browser without location access as unsupported', () => {
    vi.stubGlobal('navigator', {})
    const onReading = vi.fn()
    geolocationSource.watch(onReading)()
    expect(onReading).toHaveBeenCalledExactlyOnceWith({ ok: false, error: 'unsupported' })
  })
})
