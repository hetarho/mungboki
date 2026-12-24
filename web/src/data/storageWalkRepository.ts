import type { Result } from '../domain/result.ts'
import type { StorageError } from '../domain/storageError.ts'
import type { WalkList, WalkRepository } from '../domain/walk/walk.ts'
import type { KeyValueStorage } from './browserStorage.ts'
import { isWalk, isWalkIndex } from './guards.ts'
import { STORAGE_KEYS } from './storageConfig.ts'
import { attempt, versionedSlot } from './versionedSlot.ts'

/** One key per walk plus an index of ids, so that one broken walk does not lose the others. */
export function storageWalkRepository(storage: KeyValueStorage): WalkRepository {
  const index = versionedSlot(storage, STORAGE_KEYS.walkIndex, isWalkIndex)
  const walkSlot = (id: string) => versionedSlot(storage, STORAGE_KEYS.walkPrefix + id, isWalk)

  function storedIds(): string[] {
    const keys = Array.from({ length: storage.length }, (_, position) => storage.key(position))
    return keys.flatMap((key) =>
      key?.startsWith(STORAGE_KEYS.walkPrefix) ? [key.slice(STORAGE_KEYS.walkPrefix.length)] : [],
    )
  }

  /** A broken index is rebuilt from the walk keys themselves. */
  function readIds(): Result<string[], StorageError> {
    const ids = index.read()
    if (ids.ok) return { ok: true, value: ids.value ?? [] }
    return ids.error === 'invalid' ? attempt(storedIds) : ids
  }

  return {
    async list() {
      const ids = readIds()
      if (!ids.ok) return ids

      const list: WalkList = { walks: [], unreadable: [] }
      for (const id of ids.value) {
        const walk = walkSlot(id).read()
        if (walk.ok && walk.value) list.walks.push(walk.value)
        else list.unreadable.push({ id, error: walk.ok ? 'invalid' : walk.error })
      }
      list.walks.sort((a, b) => b.startedAt - a.startedAt)
      return { ok: true, value: list }
    },

    async find(id) {
      return walkSlot(id).read()
    },

    async save(walk) {
      const ids = readIds()
      if (!ids.ok) return ids

      const slot = walkSlot(walk.id)
      const written = slot.write(walk)
      if (!written.ok) return written

      const isNew = !ids.value.includes(walk.id)
      const indexed = index.write(isNew ? [...ids.value, walk.id] : ids.value)
      // Without its index entry a new walk would never be listed, so do not leave it behind.
      if (!indexed.ok && isNew) slot.remove()
      return indexed
    },
  }
}
