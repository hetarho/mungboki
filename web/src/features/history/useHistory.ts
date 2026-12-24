import { useEffect, useState } from 'react'
import { dogNameOf, type DogRepository } from '../../domain/dog.ts'
import type { WalkList, WalkRepository } from '../../domain/walk/walk.ts'

type History =
  | { status: 'loading' | 'failed' }
  | { status: 'loaded'; list: WalkList; dogName: string }

/** Reads the saved walks, newest first. */
export function useHistory(walks: WalkRepository, dog: DogRepository): History {
  const [history, setHistory] = useState<History>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    void Promise.all([walks.list(), dog.load()]).then(([list, loadedDog]) => {
      if (cancelled) return
      setHistory(
        list.ok
          ? { status: 'loaded', list: list.value, dogName: dogNameOf(loadedDog) }
          : { status: 'failed' },
      )
    })
    return () => {
      cancelled = true
    }
  }, [walks, dog])

  return history
}
