import { useEffect, useState } from 'react'
import { localDayOf, type TimezoneOffsetAt } from '../domain/motivation/localDay.ts'
import { MOTIVE_CONFIG } from '../domain/motivation/motivationConfig.ts'

/** Today's day number, kept current while a screen stays open or comes back after midnight. */
export function useLocalDay(now: () => number, offsetAt: TimezoneOffsetAt): number {
  const [day, setDay] = useState(() => localDayOf(now(), offsetAt))

  useEffect(() => {
    const timer = setInterval(
      () => setDay(localDayOf(now(), offsetAt)),
      MOTIVE_CONFIG.dayCheckEveryMs,
    )
    return () => clearInterval(timer)
  }, [now, offsetAt])

  return day
}
