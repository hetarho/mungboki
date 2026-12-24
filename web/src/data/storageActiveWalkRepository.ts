import type { ActiveWalkRepository } from '../domain/walk/activeWalk.ts'
import type { KeyValueStorage } from './browserStorage.ts'
import { isActiveWalk } from './guards.ts'
import { STORAGE_KEYS } from './storageConfig.ts'
import { versionedSlot } from './versionedSlot.ts'

export function storageActiveWalkRepository(storage: KeyValueStorage): ActiveWalkRepository {
  const slot = versionedSlot(storage, STORAGE_KEYS.activeWalk, isActiveWalk)
  return {
    load: async () => slot.read(),
    save: async (activeWalk) => slot.write(activeWalk),
    clear: async () => slot.remove(),
  }
}
