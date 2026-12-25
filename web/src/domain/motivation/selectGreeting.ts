import type { GreetingKey } from './greetings.ts'
import { localHourOf, type TimezoneOffsetAt } from './localDay.ts'
import { MOTIVE_CONFIG } from './motivationConfig.ts'
import { dayProgress, type CountedWalk } from './progress.ts'
import { walkStreak } from './streak.ts'

export function timeOfDay(hour: number): 'morning' | 'afternoon' | 'evening' | 'night' {
  if (hour < MOTIVE_CONFIG.morningFromHour || hour >= MOTIVE_CONFIG.nightFromHour) return 'night'
  if (hour < MOTIVE_CONFIG.afternoonFromHour) return 'morning'
  if (hour < MOTIVE_CONFIG.eveningFromHour) return 'afternoon'
  return 'evening'
}

/** Today's progress comes first, then the time of day, coloured by a running streak (MOTIVE-6). */
export function selectGreeting(
  walks: readonly CountedWalk[],
  dog: { name: string; goalMeters: number },
  now: number,
  offsetAt: TimezoneOffsetAt,
): { key: GreetingKey; dogName: string } {
  const greet = (key: GreetingKey) => ({ key, dogName: dog.name })
  const today = dayProgress(walks, dog.goalMeters, now, offsetAt)
  if (today.goalMet) return greet('goalMet')
  if (today.stamped) return greet('stamped')
  const time = timeOfDay(localHourOf(now, offsetAt))
  // No streak at night: with the day nearly over it would read as an alarm (MOTIVE-1).
  if (time === 'night') return greet('night')
  if (walks.length === 0) return greet('firstWalk')
  return greet(walkStreak(walks, now, offsetAt).current > 0 ? `${time}Streak` : time)
}
