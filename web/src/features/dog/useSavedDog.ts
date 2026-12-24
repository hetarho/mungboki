import { useEffect, useState } from 'react'
import type { Dog, DogRepository } from '../../domain/dog.ts'
import type { Result } from '../../domain/result.ts'
import type { StorageError } from '../../domain/storageError.ts'

type LoadedDog = Result<Dog | null, StorageError>

/** The stored profile as it was when the screen opened. `null` until it is read. */
export function useSavedDog(dogs: DogRepository): LoadedDog | null {
  const [loaded, setLoaded] = useState<LoadedDog | null>(null)

  useEffect(() => {
    let cancelled = false
    void dogs.load().then((result) => {
      if (!cancelled) setLoaded(result)
    })
    return () => {
      cancelled = true
    }
  }, [dogs])

  return loaded
}

/**
 * Nothing is saved yet, or what is saved is broken and may be replaced. Storage that cannot
 * be reached or was written by a newer app does not count: saving would fail there.
 */
export function needsSetup(loaded: LoadedDog): boolean {
  return loaded.ok ? loaded.value === null : loaded.error === 'invalid'
}
