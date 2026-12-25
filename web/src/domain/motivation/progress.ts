import { dogStepsOf } from '../dogSteps.ts'
import { goalPercent } from '../walk/dayProgress.ts'
import type { Walk } from '../walk/walk.ts'
import { localDayOf, weekOf, type TimezoneOffsetAt } from './localDay.ts'
import { MOTIVE_CONFIG } from './motivationConfig.ts'

/** What motivation counts of a walk. It belongs to the local date it started (MOTIVE-7). */
export type CountedWalk = Pick<Walk, 'startedAt' | 'distanceMeters'>

export function earnsStamp(dayDistanceMeters: number): boolean {
  return dayDistanceMeters >= MOTIVE_CONFIG.minCountedMeters
}

/** Total distance of every day that has a walk, by day number. */
export function distanceByDay(
  walks: readonly CountedWalk[],
  offsetAt: TimezoneOffsetAt,
): Map<number, number> {
  const totals = new Map<number, number>()
  for (const walk of walks) {
    const day = localDayOf(walk.startedAt, offsetAt)
    totals.set(day, (totals.get(day) ?? 0) + walk.distanceMeters)
  }
  return totals
}

/**
 * The day of `at` measured against a goal: today with the goal in force, or the day of a past
 * walk with its `goalMetersAtFinish` (DOG-4).
 */
export function dayProgress(
  walks: readonly CountedWalk[],
  goalMeters: number,
  at: number,
  offsetAt: TimezoneOffsetAt,
) {
  const distanceMeters = distanceByDay(walks, offsetAt).get(localDayOf(at, offsetAt)) ?? 0
  return {
    distanceMeters,
    goalMeters,
    percent: goalPercent(distanceMeters, goalMeters),
    goalMet: distanceMeters >= goalMeters,
    stamped: earnsStamp(distanceMeters),
  }
}

/** Distance walked from Monday to Sunday of the current week (MOTIVE-8). */
export function weekDistanceMeters(
  walks: readonly CountedWalk[],
  now: number,
  offsetAt: TimezoneOffsetAt,
): number {
  const totals = distanceByDay(walks, offsetAt)
  return weekOf(localDayOf(now, offsetAt)).reduce((sum, day) => sum + (totals.get(day) ?? 0), 0)
}

/**
 * The dog's steps of the walks started on the day of `now`, each with the ratio saved with it
 * (MOTIVE-8, WALK-16). A walk without steps or without a ratio adds nothing.
 */
export function todayDogSteps(
  walks: readonly Pick<Walk, 'startedAt' | 'ownerSteps' | 'stepRatio'>[],
  now: number,
  offsetAt: TimezoneOffsetAt,
): number {
  const today = localDayOf(now, offsetAt)
  return walks
    .filter((walk) => localDayOf(walk.startedAt, offsetAt) === today)
    .reduce((sum, walk) => sum + (dogStepsOf(walk.ownerSteps ?? 0, walk.stepRatio ?? null) ?? 0), 0)
}

/** The longest single walk ever, 0 before the first one (MOTIVE-8). */
export function bestWalkMeters(walks: readonly CountedWalk[]): number {
  return walks.reduce((best, walk) => Math.max(best, walk.distanceMeters), 0)
}
