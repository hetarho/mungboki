// The one place that constructs repository implementations (ARCH-5).
import { createContext, useContext } from 'react'
import { browserStorage } from '../data/browserStorage.ts'
import { storageActiveWalkRepository } from '../data/storageActiveWalkRepository.ts'
import { storageDogRepository } from '../data/storageDogRepository.ts'
import { storageWalkRepository } from '../data/storageWalkRepository.ts'
import type { DogRepository } from '../domain/dog.ts'
import type { ActiveWalkRepository } from '../domain/walk/activeWalk.ts'
import type { WalkRepository } from '../domain/walk/walk.ts'

export type Repositories = {
  dog: DogRepository
  walks: WalkRepository
  activeWalk: ActiveWalkRepository
}

/** Defaults to device storage; a test provides its own repositories. */
export const RepositoriesContext = createContext<Repositories>({
  dog: storageDogRepository(browserStorage),
  walks: storageWalkRepository(browserStorage),
  activeWalk: storageActiveWalkRepository(browserStorage),
})

export function useRepositories(): Repositories {
  return useContext(RepositoriesContext)
}
