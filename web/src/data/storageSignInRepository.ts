import type { SignInRepository } from '../domain/signIn.ts'
import type { KeyValueStorage } from './browserStorage.ts'
import { STORAGE_KEYS } from './storageConfig.ts'
import { versionedSlot } from './versionedSlot.ts'

export function storageSignInRepository(storage: KeyValueStorage): SignInRepository {
  const slot = versionedSlot(storage, STORAGE_KEYS.signedIn, (data): data is true => data === true)
  return {
    async isSignedIn() {
      const stored = slot.read()
      return stored.ok ? { ok: true, value: stored.value === true } : stored
    },
    signIn: async () => slot.write(true),
    signOut: async () => slot.remove(),
  }
}
