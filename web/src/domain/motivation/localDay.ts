/**
 * Minutes from local time to UTC at the instant `at`, signed as `Date.getTimezoneOffset` does
 * (-540 in Korea). Asked per instant, so a daylight saving change does not move past walks.
 */
export type TimezoneOffsetAt = (at: number) => number

const MS_PER_MINUTE = 60_000
const MS_PER_HOUR = 60 * MS_PER_MINUTE
const MS_PER_DAY = 24 * MS_PER_HOUR
const DAYS_PER_WEEK = 7
/** Day 0 (1970-01-01) was a Thursday, three days after a Monday. */
const DAY_ZERO_WEEKDAY = 3

function localTime(at: number, offsetAt: TimezoneOffsetAt): number {
  return at - offsetAt(at) * MS_PER_MINUTE
}

/** The local date of `at`, as a day number. Consecutive dates differ by one. */
export function localDayOf(at: number, offsetAt: TimezoneOffsetAt): number {
  return Math.floor(localTime(at, offsetAt) / MS_PER_DAY)
}

export function localHourOf(at: number, offsetAt: TimezoneOffsetAt): number {
  const time = localTime(at, offsetAt)
  return Math.floor((time - Math.floor(time / MS_PER_DAY) * MS_PER_DAY) / MS_PER_HOUR)
}

/** Korean weekday initials in the order of `weekOf`. */
export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'] as const

/** The day numbers from Monday to Sunday of the week that holds `day`. */
export function weekOf(day: number): number[] {
  const monday = day - ((day + DAY_ZERO_WEEKDAY) % DAYS_PER_WEEK)
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => monday + index)
}
