import { paceMinutesPerKm } from '../walk/pace.ts'
import type { Walk } from '../walk/walk.ts'
import { localDayOf, type TimezoneOffsetAt } from './localDay.ts'
import { MOTIVE_CONFIG } from './motivationConfig.ts'
import { distanceByDay, earnsStamp, type CountedWalk } from './progress.ts'
import type { WishKey } from './wishes.ts'

/** What a wish is judged by. */
export type WishWalk = CountedWalk & Pick<Walk, 'durationMs'>

const MS_PER_MINUTE = 60_000

/** Takes the place of `bitMore`, the last wish of the MOTIVE-12 list, which starts over with this one. */
const BIT_MORE_STAND_IN: WishKey = 'justOut'

/**
 * The wish each day takes in turn. `bitMore` is kept away from its stand-in, so that
 * neighbouring days differ whether or not the stand-in is used.
 */
const WISH_BY_DAY: readonly WishKey[] = [
  'justOut',
  'together15',
  'halfKm',
  'bitMore',
  'single20',
  'unhurried',
]

/** The dog's wish for the local day of `at` (MOTIVE-12). */
export function wishOfDay(
  walks: readonly CountedWalk[],
  at: number,
  offsetAt: TimezoneOffsetAt,
): WishKey {
  const day = localDayOf(at, offsetAt)
  const wish = WISH_BY_DAY[day % WISH_BY_DAY.length]
  if (wish === 'bitMore' && !distanceByDay(walks, offsetAt).has(day - 1)) return BIT_MORE_STAND_IN
  return wish
}

/**
 * Any counted distance is real movement (WALK-2), so a walk too short for a shown pace is a slow
 * one. Without any distance nothing tells that there was a walk.
 */
function isUnhurried({ durationMs, distanceMeters }: WishWalk): boolean {
  const pace = paceMinutesPerKm(durationMs, distanceMeters) ?? Infinity
  return (
    distanceMeters > 0 &&
    durationMs >= MOTIVE_CONFIG.wishUnhurriedMinutes * MS_PER_MINUTE &&
    pace > MOTIVE_CONFIG.wishUnhurriedPaceMinutesPerKm
  )
}

/** Whether the finished walks of the local day of `at` grant the wish (MOTIVE-12). */
export function isWishGranted(
  wish: WishKey,
  walks: readonly WishWalk[],
  at: number,
  offsetAt: TimezoneOffsetAt,
): boolean {
  const day = localDayOf(at, offsetAt)
  const distances = distanceByDay(walks, offsetAt)
  const dayMeters = distances.get(day) ?? 0
  const dayWalks = walks.filter(({ startedAt }) => localDayOf(startedAt, offsetAt) === day)

  switch (wish) {
    case 'justOut':
      return earnsStamp(dayMeters)
    case 'together15': {
      const dayMs = dayWalks.reduce((total, { durationMs }) => total + durationMs, 0)
      return dayMs >= MOTIVE_CONFIG.wishTogetherMinutes * MS_PER_MINUTE
    }
    case 'halfKm':
      return dayMeters >= MOTIVE_CONFIG.wishDistanceMeters
    case 'single20':
      return dayWalks.some(
        ({ durationMs }) => durationMs >= MOTIVE_CONFIG.wishSingleWalkMinutes * MS_PER_MINUTE,
      )
    case 'unhurried':
      return dayWalks.some(isUnhurried)
    case 'bitMore':
      return dayMeters > (distances.get(day - 1) ?? 0)
  }
}
