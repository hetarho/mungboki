import { useEffect, useState } from 'react'
import { dailyGoalMetersOf, dogNameOf, type DogRepository } from '../../domain/dog.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'

/** The dog's name, its daily goal and the walks finished before this one. `null` until all are read. */
export function useDayProgress(dogs: DogRepository, walks: WalkRepository) {
  const [day, setDay] = useState<{
    dogName: string
    goalMeters: number
    walks: Walk[]
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    void Promise.all([dogs.load(), walks.list()]).then(([loadedDog, list]) => {
      if (cancelled) return
      setDay({
        dogName: dogNameOf(loadedDog),
        goalMeters: dailyGoalMetersOf(loadedDog),
        walks: list.ok ? list.value.walks : [],
      })
    })
    return () => {
      cancelled = true
    }
  }, [dogs, walks])

  return day
}
