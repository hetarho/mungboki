import { useEffect, useState } from 'react'
import { localDayOf, type TimezoneOffsetAt } from '../../domain/motivation/localDay.ts'
import { MOTIVE_CONFIG } from '../../domain/motivation/motivationConfig.ts'

/**
 * The moment Home is summed up as of. It moves on when the local date changes and when the page is
 * shown again, so that a Home left open never keeps yesterday's day or last week's letter.
 */
export function useSummaryTime(now: () => number, offsetAt: TimezoneOffsetAt): number {
  const [at, setAt] = useState(now)

  useEffect(() => {
    const followDate = () => {
      const current = now()
      setAt((last) =>
        localDayOf(last, offsetAt) === localDayOf(current, offsetAt) ? last : current,
      )
    }
    const refreshWhenShown = () => {
      if (document.visibilityState === 'visible') setAt(now())
    }
    const timer = setInterval(followDate, MOTIVE_CONFIG.dateCheckEveryMs)
    document.addEventListener('visibilitychange', refreshWhenShown)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshWhenShown)
    }
  }, [now, offsetAt])

  return at
}
