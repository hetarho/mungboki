import { useEffect, useState } from 'react'
import type { DogRepository } from '../../domain/dog.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'
import { loadDailyGoalMeters } from './dailyGoal.ts'

/** The daily goal and the walks finished before this one. `null` until both are read. */
export function useDayProgress(dogs: DogRepository, walks: WalkRepository) {
  const [day, setDay] = useState<{ goalMeters: number; walks: Walk[] } | null>(null)

  useEffect(() => {
    let cancelled = false
    void Promise.all([loadDailyGoalMeters(dogs), walks.list()]).then(([goalMeters, list]) => {
      if (!cancelled) setDay({ goalMeters, walks: list.ok ? list.value.walks : [] })
    })
    return () => {
      cancelled = true
    }
  }, [dogs, walks])

  return day
}
