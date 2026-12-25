import type { Walk } from './walk.ts'

type Walked = Pick<Walk, 'startedAt' | 'distanceMeters'>

/**
 * Distance walked on the local date `live` started on (MOTIVE-7): the saved walks and `live`
 * itself. A walk continued after it was saved (WALK-8) is among the saved ones too, and counts once.
 */
export function distanceOnDayMeters(saved: readonly Walked[], live: Walked): number {
  const day = new Date(live.startedAt).toDateString()
  return saved
    .filter(({ startedAt }) => startedAt !== live.startedAt)
    .filter(({ startedAt }) => new Date(startedAt).toDateString() === day)
    .reduce((total, walk) => total + walk.distanceMeters, live.distanceMeters)
}

/** Whole percent of the goal walked, rounded down so that 100 means the goal is met. */
export function goalPercent(distanceMeters: number, goalMeters: number): number {
  return Math.floor((distanceMeters / goalMeters) * 100)
}
