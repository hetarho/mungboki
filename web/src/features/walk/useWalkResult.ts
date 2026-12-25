import { useEffect, useState } from 'react'
import { dogBreedOf, dogNameOf, type DogRepository } from '../../domain/dog.ts'
import { dogSizeOfBreed } from '../../domain/pawSteps/dogSizeOfBreed.ts'
import type { DogSize } from '../../domain/pawSteps/pawStepConfig.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'

type WalkResult =
  | { status: 'loading' | 'missing' }
  /** `walks` holds every saved walk, this one included. */
  | { status: 'found'; walk: Walk; walks: Walk[]; dogName: string; dogSize: DogSize }

/** Reads the finished walk and what its outcome is judged with. */
export function useWalkResult(
  walkId: string | null,
  walks: WalkRepository,
  dog: DogRepository,
): WalkResult {
  const [result, setResult] = useState<WalkResult>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    void Promise.all([walks.list(), dog.load()]).then(([list, loadedDog]) => {
      if (cancelled) return
      const all = list.ok ? list.value.walks : []
      const walk = all.find(({ id }) => id === walkId)
      setResult(
        walk
          ? {
              status: 'found',
              walk,
              walks: all,
              dogName: dogNameOf(loadedDog),
              dogSize: dogSizeOfBreed(dogBreedOf(loadedDog)),
            }
          : { status: 'missing' },
      )
    })
    return () => {
      cancelled = true
    }
  }, [walkId, walks, dog])

  return result
}
