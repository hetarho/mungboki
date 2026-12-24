import type { Walk } from './walk.ts'

/** Distance of the walks that started on the same local date as `at` (MOTIVE-7). */
export function distanceOnDayMeters(
  walks: readonly Pick<Walk, 'startedAt' | 'distanceMeters'>[],
  at: number,
): number {
  const day = new Date(at).toDateString()
  return walks
    .filter((walk) => new Date(walk.startedAt).toDateString() === day)
    .reduce((total, walk) => total + walk.distanceMeters, 0)
}

/** Whole percent of the goal walked, rounded down so that 100 means the goal is met. */
export function goalPercent(distanceMeters: number, goalMeters: number): number {
  return Math.floor((distanceMeters / goalMeters) * 100)
}
