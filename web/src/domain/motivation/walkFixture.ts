import type { TimezoneOffsetAt } from './localDay.ts'
import type { CountedWalk } from './progress.ts'

/** Test fixture: Korean time, so results do not depend on the time zone of the test run. */
export const koreaOffset: TimezoneOffsetAt = () => -540

/** A moment in December 2026 in Korea. The 21st is a Monday. */
export function koreaTime(date: number, hour = 12, minute = 0): number {
  return Date.UTC(2026, 11, date, hour - 9, minute)
}

export function walkOn(date: number, distanceMeters = 500, hour = 12): CountedWalk {
  return { startedAt: koreaTime(date, hour), distanceMeters }
}
