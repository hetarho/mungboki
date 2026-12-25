import type { TrackPoint } from './trackPoint.ts'

/** The same meridian as `longitude`, written so that the short way from `reference` is direct. */
export function longitudeNear(reference: number, longitude: number): number {
  return longitude - 360 * Math.round((longitude - reference) / 360)
}

/**
 * The route with longitudes that run on across the 180th meridian instead of jumping by 360,
 * starting near `reference`. Routes given the same reference can be drawn side by side.
 */
export function unwrapRoute(route: readonly TrackPoint[], reference: number): TrackPoint[] {
  let previous = reference
  return route.map((point) => {
    previous = longitudeNear(previous, point.longitude)
    return { ...point, longitude: previous }
  })
}
