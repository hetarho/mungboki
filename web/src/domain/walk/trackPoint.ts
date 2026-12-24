/** One position reading on a route. */
export type TrackPoint = {
  latitude: number
  longitude: number
  accuracyMeters: number
  /** Epoch milliseconds. */
  timestamp: number
}
