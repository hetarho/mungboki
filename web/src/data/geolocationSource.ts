import type { PositionFailure, PositionSource } from '../domain/walk/positionSource.ts'

// `GeolocationPositionError.PERMISSION_DENIED`, which only exists where the API does.
const PERMISSION_DENIED = 1

export const geolocationSource: PositionSource = {
  watch(onReading) {
    const geolocation = 'geolocation' in navigator ? navigator.geolocation : undefined
    if (!geolocation) {
      onReading({ ok: false, error: 'unsupported' })
      return () => {}
    }
    const watchId = geolocation.watchPosition(
      ({ coords, timestamp }) =>
        onReading({
          ok: true,
          value: {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracyMeters: coords.accuracy,
            timestamp,
          },
        }),
      ({ code }) => {
        const error: PositionFailure = code === PERMISSION_DENIED ? 'denied' : 'unavailable'
        onReading({ ok: false, error })
      },
      { enableHighAccuracy: true },
    )
    return () => geolocation.clearWatch(watchId)
  },
}
