import type { ScreenNoticeRepository } from '../domain/walk/screenNotice.ts'
import type { KeyValueStorage } from './browserStorage.ts'
import { STORAGE_KEYS } from './storageConfig.ts'
import { versionedSlot } from './versionedSlot.ts'

export function storageScreenNoticeRepository(storage: KeyValueStorage): ScreenNoticeRepository {
  const slot = versionedSlot(storage, STORAGE_KEYS.screenNotice, (data): data is true => data === true)
  return {
    async isAcknowledged() {
      const stored = slot.read()
      return stored.ok ? { ok: true, value: stored.value === true } : stored
    },
    acknowledge: async () => slot.write(true),
  }
}
