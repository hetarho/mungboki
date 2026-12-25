import { useEffect, useState } from 'react'
import { dogNameOf, type DogRepository } from '../../domain/dog.ts'
import { stepRatioInForce } from '../../domain/dogSteps.ts'

/** The dog's name and step ratio, read when the screen opens. `null` until read. */
export function useDogStepProfile(dogs: DogRepository) {
  const [profile, setProfile] = useState<{ dogName: string; stepRatio: number | null } | null>(null)

  useEffect(() => {
    let cancelled = false
    void dogs.load().then((loaded) => {
      if (cancelled) return
      setProfile({ dogName: dogNameOf(loaded), stepRatio: stepRatioInForce(loaded) })
    })
    return () => {
      cancelled = true
    }
  }, [dogs])

  return profile
}
