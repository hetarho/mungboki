import type { LetterClosingKey } from './letterTexts.ts'
import { localDayOf, weekOf, type TimezoneOffsetAt } from './localDay.ts'
import { distanceByDay, earnsStamp, type CountedWalk } from './progress.ts'

export type LastWeek = {
  walkCount: number
  distanceMeters: number
  stampCount: number
  /** The day of the longest single walk, as an index into `weekOf`: 0 is Monday. */
  longestWeekday: number
}

/** The distance of each day of `week` that has a walk. */
function walkedDays(totals: ReadonlyMap<number, number>, week: readonly number[]): number[] {
  return week.flatMap((day) => totals.get(day) ?? [])
}

const sum = (distances: readonly number[]) => distances.reduce((total, meters) => total + meters, 0)

/** The dog's letter about the week before this one, or `null` when it has no walk (MOTIVE-13). */
export function lastWeekLetter(
  walks: readonly CountedWalk[],
  now: number,
  offsetAt: TimezoneOffsetAt,
): (LastWeek & { closing: LetterClosingKey }) | null {
  const thisMonday = weekOf(localDayOf(now, offsetAt))[0]
  const lastWeek = weekOf(thisMonday - 1)
  const weekBefore = weekOf(lastWeek[0] - 1)

  const lastWalks = walks.filter((walk) => lastWeek.includes(localDayOf(walk.startedAt, offsetAt)))
  if (lastWalks.length === 0) return null

  const totals = distanceByDay(walks, offsetAt)
  const lastDays = walkedDays(totals, lastWeek)
  const daysBefore = walkedDays(totals, weekBefore)
  const distanceMeters = sum(lastDays)
  const stampCount = lastDays.filter(earnsStamp).length
  const longest = lastWalks.reduce((best, walk) =>
    walk.distanceMeters > best.distanceMeters ? walk : best,
  )

  const closing = (): LetterClosingKey => {
    if (stampCount === lastWeek.length) return 'everyDay'
    return daysBefore.length > 0 && distanceMeters > sum(daysBefore) ? 'more' : 'invite'
  }
  return {
    walkCount: lastWalks.length,
    distanceMeters,
    stampCount,
    longestWeekday: lastWeek.indexOf(localDayOf(longest.startedAt, offsetAt)),
    closing: closing(),
  }
}
