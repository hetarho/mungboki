import { useEffect, useState } from 'react'
import { dogNameOf, type DogRepository } from '../../domain/dog.ts'
import { territoryGain, type TerritoryGain } from '../../domain/walk/territory.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'

type WalkResult =
  | { status: 'loading' | 'missing' }
  /** `walks` holds every saved walk that can be read, this one included. */
  | {
      status: 'found'
      walk: Walk
      walks: Walk[]
      dogName: string
      territoryGain: TerritoryGain | null
    }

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
      const saved = list.ok ? list.value : { walks: [], unreadable: [] }
      const walk = saved.walks.find(({ id }) => id === walkId)
      setResult(
        walk
          ? {
              status: 'found',
              walk,
              walks: saved.walks,
              dogName: dogNameOf(loadedDog),
              territoryGain: territoryGain(walk, saved),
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
