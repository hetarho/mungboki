/**
 * Why stored records could not be read or written.
 * - `unavailable`: the storage cannot be reached.
 * - `full`: there is no room for the value.
 * - `invalid`: the stored value fails validation.
 * - `newerVersion`: a newer app wrote the value. It is left untouched.
 */
export type StorageError = 'unavailable' | 'full' | 'invalid' | 'newerVersion'
