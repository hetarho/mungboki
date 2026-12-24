import { localDayOf, weekOf, type TimezoneOffsetAt } from './localDay.ts'
import { distanceByDay, earnsStamp, type CountedWalk } from './progress.ts'

/** The day numbers that earned a stamp (MOTIVE-2). */
export function stampedDays(
  walks: readonly CountedWalk[],
  offsetAt: TimezoneOffsetAt,
): Set<number> {
  const earned = [...distanceByDay(walks, offsetAt)].filter(([, meters]) => earnsStamp(meters))
  return new Set(earned.map(([day]) => day))
}

/** Monday to Sunday of the current week (MOTIVE-5). */
export function weekStamps(
  walks: readonly CountedWalk[],
  now: number,
  offsetAt: TimezoneOffsetAt,
): { earned: boolean; today: boolean }[] {
  const stamped = stampedDays(walks, offsetAt)
  const today = localDayOf(now, offsetAt)
  return weekOf(today).map((day) => ({ earned: stamped.has(day), today: day === today }))
}
