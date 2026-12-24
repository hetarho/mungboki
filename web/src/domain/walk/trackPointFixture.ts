import type { TrackPoint } from './trackPoint.ts'

const ORIGIN = { latitude: 37.5665, longitude: 126.978 }
const METERS_PER_LATITUDE_DEGREE = 111_195

/** Test fixture: a reading `northMeters` from a fixed origin, taken `seconds` after time zero. */
export function pointAt(northMeters: number, seconds: number, accuracyMeters = 5): TrackPoint {
  return {
    latitude: ORIGIN.latitude + northMeters / METERS_PER_LATITUDE_DEGREE,
    longitude: ORIGIN.longitude,
    accuracyMeters,
    timestamp: seconds * 1000,
  }
}
