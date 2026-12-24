import type { DogRepository } from '../domain/dog.ts'
import type { KeyValueStorage } from './browserStorage.ts'
import { isDog } from './guards.ts'
import { STORAGE_KEYS } from './storageConfig.ts'
import { versionedSlot } from './versionedSlot.ts'

export function storageDogRepository(storage: KeyValueStorage): DogRepository {
  const slot = versionedSlot(storage, STORAGE_KEYS.dog, isDog)
  return {
    load: async () => slot.read(),
    save: async (dog) => slot.write(dog),
  }
}
