import { localDayOf, type TimezoneOffsetAt } from './localDay.ts'
import type { CountedWalk } from './progress.ts'
import { stampedDays } from './stamps.ts'

/** The number of consecutive stamped days that end on `day`. */
function runEndingOn(stamped: ReadonlySet<number>, day: number): number {
  let length = 0
  while (stamped.has(day - length)) length += 1
  return length
}

/**
 * MOTIVE-4: `current` ends today, or yesterday while today can still be stamped.
 * `best` is the longest run there has been, so a broken streak keeps it.
 */
export function walkStreak(
  walks: readonly CountedWalk[],
  now: number,
  offsetAt: TimezoneOffsetAt,
): { current: number; best: number } {
  const stamped = stampedDays(walks, offsetAt)
  const today = localDayOf(now, offsetAt)
  return {
    current: runEndingOn(stamped, stamped.has(today) ? today : today - 1),
    best: [...stamped].reduce((best, day) => Math.max(best, runEndingOn(stamped, day)), 0),
  }
}
