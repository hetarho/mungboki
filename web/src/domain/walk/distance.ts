import type { TrackPoint } from './trackPoint.ts'

export const EARTH_RADIUS_METERS = 6_371_000

export type Coordinates = Pick<TrackPoint, 'latitude' | 'longitude'>

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/** Great-circle distance between two positions (haversine). */
export function distanceMeters(from: Coordinates, to: Coordinates): number {
  const latitudeHalfChord = Math.sin(toRadians(to.latitude - from.latitude) / 2)
  const longitudeHalfChord = Math.sin(toRadians(to.longitude - from.longitude) / 2)
  const chordSquared =
    latitudeHalfChord ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * longitudeHalfChord ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(chordSquared)))
}
