import type { Result } from '../domain/result.ts'
import type { StorageError } from '../domain/storageError.ts'
import type { KeyValueStorage } from './browserStorage.ts'
import { isRecord } from './guards.ts'
import { SCHEMA_VERSION } from './storageConfig.ts'

export function attempt<T>(access: () => T): Result<T, StorageError> {
  try {
    return { ok: true, value: access() }
  } catch (error) {
    const isQuota = isRecord(error) && error.name === 'QuotaExceededError'
    return { ok: false, error: isQuota ? 'full' : 'unavailable' }
  }
}

/** The value under one key, wrapped with the schema version it was written with. */
export function versionedSlot<T>(
  storage: KeyValueStorage,
  key: string,
  isValue: (data: unknown) => data is T,
) {
  /** The stored data, not yet validated. `undefined` when the key is empty. */
  function readData(): Result<unknown, StorageError> {
    const raw = attempt(() => storage.getItem(key))
    if (!raw.ok) return raw
    if (raw.value === null) return { ok: true, value: undefined }

    let stored: unknown
    try {
      stored = JSON.parse(raw.value)
    } catch {
      return { ok: false, error: 'invalid' }
    }
    if (!isRecord(stored) || typeof stored.version !== 'number') return { ok: false, error: 'invalid' }
    if (stored.version > SCHEMA_VERSION) return { ok: false, error: 'newerVersion' }
    if (stored.version !== SCHEMA_VERSION || stored.data === undefined) return { ok: false, error: 'invalid' }
    return { ok: true, value: stored.data }
  }

  /** A broken value may be replaced; a newer or unreachable one may not. */
  function change(access: () => void): Result<void, StorageError> {
    const current = readData()
    if (!current.ok && current.error !== 'invalid') return current
    return attempt(access)
  }

  return {
    read(): Result<T | null, StorageError> {
      const data = readData()
      if (!data.ok) return data
      if (data.value === undefined) return { ok: true, value: null }
      return isValue(data.value) ? { ok: true, value: data.value } : { ok: false, error: 'invalid' }
    },
    write(value: T): Result<void, StorageError> {
      return change(() => storage.setItem(key, JSON.stringify({ version: SCHEMA_VERSION, data: value })))
    },
    remove(): Result<void, StorageError> {
      return change(() => storage.removeItem(key))
    },
  }
}
