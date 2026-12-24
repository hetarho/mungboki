import type { Result } from '../result.ts'
import type { StorageError } from '../storageError.ts'

/** Whether the owner has been told that recording stops with the screen off (WALK-6). */
export interface ScreenNoticeRepository {
  isAcknowledged(): Promise<Result<boolean, StorageError>>
  acknowledge(): Promise<Result<void, StorageError>>
}
