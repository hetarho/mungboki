import { useEffect, useState } from 'react'
import { dailyGoalMetersOf, dogBreedOf, type DogRepository } from '../../domain/dog.ts'
import { dogSizeOfBreed } from '../../domain/pawSteps/dogSizeOfBreed.ts'
import type { DogSize } from '../../domain/pawSteps/pawStepConfig.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'

/** The daily goal, the dog's size and the walks finished before this one. `null` until all are read. */
export function useDayProgress(dogs: DogRepository, walks: WalkRepository) {
  const [day, setDay] = useState<{
    goalMeters: number
    dogSize: DogSize
    walks: Walk[]
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    void Promise.all([dogs.load(), walks.list()]).then(([loadedDog, list]) => {
      if (cancelled) return
      setDay({
        goalMeters: dailyGoalMetersOf(loadedDog),
        dogSize: dogSizeOfBreed(dogBreedOf(loadedDog)),
        walks: list.ok ? list.value.walks : [],
      })
    })
    return () => {
      cancelled = true
    }
  }, [dogs, walks])

  return day
}
