import { useEffect, useState } from 'react'
import { dailyGoalMetersOf, dogBreedOf, dogNameOf, type DogRepository } from '../../domain/dog.ts'
import { GREETINGS } from '../../domain/motivation/greetings.ts'
import type { TimezoneOffsetAt } from '../../domain/motivation/localDay.ts'
import { bestWalkMeters, dayProgress, weekDistanceMeters } from '../../domain/motivation/progress.ts'
import { selectGreeting } from '../../domain/motivation/selectGreeting.ts'
import { weekStamps } from '../../domain/motivation/stamps.ts'
import { walkStreak } from '../../domain/motivation/streak.ts'
import { dogSizeOfBreed } from '../../domain/pawSteps/dogSizeOfBreed.ts'
import type { DogSize } from '../../domain/pawSteps/pawStepConfig.ts'
import { pawSteps } from '../../domain/pawSteps/pawSteps.ts'
import type { WalkList, WalkRepository } from '../../domain/walk/walk.ts'

function summarize(
  { walks, unreadable }: WalkList,
  dog: { name: string; goalMeters: number; size: DogSize },
  now: number,
  offsetAt: TimezoneOffsetAt,
) {
  const { key, dogName } = selectGreeting(walks, dog, now, offsetAt)
  const today = dayProgress(walks, dog.goalMeters, now, offsetAt)
  return {
    greeting: GREETINGS[key](dogName),
    /** Nothing has been walked yet; records that cannot be read still count as walks. */
    firstDay: walks.length === 0 && unreadable.length === 0,
    today,
    todayPawSteps: pawSteps(today.distanceMeters, dog.size),
    week: weekStamps(walks, now, offsetAt),
    weekMeters: weekDistanceMeters(walks, now, offsetAt),
    bestMeters: bestWalkMeters(walks),
    streak: walkStreak(walks, now, offsetAt),
  }
}

type Home = { dogName: string; photoDataUrl: string | undefined } & (
  | { status: 'failed' }
  | ({ status: 'loaded' } & ReturnType<typeof summarize>)
)

/** Reads the dog and the saved walks, and sums them up as of now. `null` until both are read. */
export function useHome(
  walks: WalkRepository,
  dogs: DogRepository,
  now: () => number,
  offsetAt: TimezoneOffsetAt,
): Home | null {
  const [home, setHome] = useState<Home | null>(null)

  useEffect(() => {
    let cancelled = false
    void Promise.all([walks.list(), dogs.load()]).then(([list, loadedDog]) => {
      if (cancelled) return
      const name = dogNameOf(loadedDog)
      const dog = {
        dogName: name,
        photoDataUrl: loadedDog.ok ? loadedDog.value?.photoDataUrl : undefined,
      }
      const goalMeters = dailyGoalMetersOf(loadedDog)
      const size = dogSizeOfBreed(dogBreedOf(loadedDog))
      setHome(
        list.ok
          ? {
              status: 'loaded',
              ...dog,
              ...summarize(list.value, { name, goalMeters, size }, now(), offsetAt),
            }
          : { status: 'failed', ...dog },
      )
    })
    return () => {
      cancelled = true
    }
  }, [walks, dogs, now, offsetAt])

  return home
}
