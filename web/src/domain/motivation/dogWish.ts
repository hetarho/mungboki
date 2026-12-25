import { paceMinutesPerKm } from '../walk/pace.ts'
import type { Walk } from '../walk/walk.ts'
import { localDayOf, type TimezoneOffsetAt } from './localDay.ts'
import { MOTIVE_CONFIG } from './motivationConfig.ts'
import { dayProgress, type CountedWalk } from './progress.ts'
import { wishDistanceMeters, type WishKey } from './wishes.ts'

/** What a wish is judged by. */
export type WishWalk = CountedWalk & Pick<Walk, 'durationMs'>

const MS_PER_MINUTE = 60_000

/** The wish each day takes in turn. */
const WISH_BY_DAY: readonly WishKey[] = [
  'justOut',
  'together15',
  'halfKm',
  'single20',
  'unhurried',
]

/** The dog's wish for the local day of `at`. It depends on the date alone (MOTIVE-12). */
export function wishOfDay(at: number, offsetAt: TimezoneOffsetAt): WishKey {
  return WISH_BY_DAY[localDayOf(at, offsetAt) % WISH_BY_DAY.length]
}

/** A walk too short to have a pace is not known to be slow. */
function isUnhurried({ durationMs, distanceMeters }: WishWalk): boolean {
  const pace = paceMinutesPerKm(durationMs, distanceMeters)
  return (
    pace !== undefined &&
    pace > MOTIVE_CONFIG.wishUnhurriedPaceMinutesPerKm &&
    durationMs >= MOTIVE_CONFIG.wishUnhurriedMinutes * MS_PER_MINUTE
  )
}

/** Whether the finished walks of the local day of `at` grant the wish (MOTIVE-12). */
export function isWishGranted(
  wish: WishKey,
  walks: readonly WishWalk[],
  goalMeters: number,
  at: number,
  offsetAt: TimezoneOffsetAt,
): boolean {
  const { distanceMeters, stamped } = dayProgress(walks, goalMeters, at, offsetAt)
  const day = localDayOf(at, offsetAt)
  const dayWalks = walks.filter(({ startedAt }) => localDayOf(startedAt, offsetAt) === day)

  switch (wish) {
    case 'justOut':
      return stamped
    case 'together15': {
      const dayMs = dayWalks.reduce((total, { durationMs }) => total + durationMs, 0)
      return dayMs >= MOTIVE_CONFIG.wishTogetherMinutes * MS_PER_MINUTE
    }
    case 'halfKm':
      return distanceMeters >= wishDistanceMeters(goalMeters)
    case 'single20':
      return dayWalks.some(
        ({ durationMs }) => durationMs >= MOTIVE_CONFIG.wishSingleWalkMinutes * MS_PER_MINUTE,
      )
    case 'unhurried':
      return dayWalks.some(isUnhurried)
  }
}
