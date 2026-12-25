import type { Result } from '../result.ts'
import type { StorageError } from '../storageError.ts'
import { paceMinutesPerKm } from '../walk/pace.ts'
import type { Walk, WalkList } from '../walk/walk.ts'
import { DIARY_LINES, type DiarySituation } from './diaryLines.ts'
import { localDayOf, localHourOf, type TimezoneOffsetAt } from './localDay.ts'
import { MOTIVE_CONFIG } from './motivationConfig.ts'
import { bestWalkMeters, distanceByDay, earnsStamp, type CountedWalk } from './progress.ts'
import { timeOfDay } from './selectGreeting.ts'

/** What the dog knows of the walk it writes about. */
export type DiaryWalk = Omit<Walk, 'route'>

/** The saved walks as far as they could be read. */
export type DiaryRecord = {
  walks: readonly CountedWalk[]
  /** Whether every saved walk is among `walks`. */
  complete: boolean
}

export function diaryRecordOf(list: Result<WalkList, StorageError>): DiaryRecord {
  if (!list.ok) return { walks: [], complete: false }
  return { walks: list.value.walks, complete: list.value.unreadable.length === 0 }
}

/**
 * The first situation that applies, in the order of MOTIVE-11. The record may hold any walk: only
 * those that started before this one count, so a later walk never changes the line. A record with
 * gaps cannot show that a walk was the first, the farthest or the one that completed the goal, so
 * those are left out.
 */
export function diarySituation(
  walk: DiaryWalk,
  { walks, complete }: DiaryRecord,
  offsetAt: TimezoneOffsetAt,
): DiarySituation {
  const { startedAt, durationMs, distanceMeters, goalMetersAtFinish } = walk
  const earlier = walks.filter((other) => other.startedAt < startedAt)
  if (complete && earlier.length === 0) return 'firstEver'
  if (complete && distanceMeters > bestWalkMeters(earlier)) return 'farthest'

  /** `undefined` when no earlier walk of the day is known. */
  const metersBefore = distanceByDay(earlier, offsetAt).get(localDayOf(startedAt, offsetAt))
  const goalLeft = goalMetersAtFinish - (metersBefore ?? 0)
  if (complete && goalLeft > 0 && distanceMeters >= goalLeft) return 'goalMet'
  if (metersBefore !== undefined) return 'again'
  if (!earnsStamp(distanceMeters)) return 'short'

  const hour = localHourOf(startedAt, offsetAt)
  if (hour < MOTIVE_CONFIG.diaryDawnUntilHour) return 'dawn'
  if (hour >= MOTIVE_CONFIG.diaryNightFromHour) return 'night'
  if (durationMs >= MOTIVE_CONFIG.diaryLongFromMs) return 'long'

  const pace = paceMinutesPerKm(durationMs, distanceMeters) ?? 0
  const slow = pace > MOTIVE_CONFIG.diaryUnhurriedSlowerThanMinutesPerKm
  if (slow && durationMs >= MOTIVE_CONFIG.diaryUnhurriedFromMs) return 'unhurried'
  return timeOfDay(hour)
}

const HASH_FACTOR = 31

/** The same number for the same id, on every call and every phone. */
function stableHash(id: string): number {
  return [...id].reduce((hash, char) => (hash * HASH_FACTOR + char.charCodeAt(0)) >>> 0, 0)
}

/** The dog's line about this walk. The walk id picks the variant, so it stays the same. */
export function diaryLine(
  walk: DiaryWalk,
  record: DiaryRecord,
  offsetAt: TimezoneOffsetAt,
): string {
  const lines = DIARY_LINES[diarySituation(walk, record, offsetAt)]
  return lines[stableHash(walk.id) % lines.length]
}
