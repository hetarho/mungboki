import type { Result } from './result.ts'
import type { StorageError } from './storageError.ts'

/** Whether the owner is signed in on this device (AUTH-1). */
export interface SignInRepository {
  isSignedIn(): Promise<Result<boolean, StorageError>>
  signIn(): Promise<Result<void, StorageError>>
  signOut(): Promise<Result<void, StorageError>>
}
