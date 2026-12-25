export const SCHEMA_VERSION = 1

export const STORAGE_KEYS = {
  signedIn: 'mungboki.signedIn',
  dog: 'mungboki.dog',
  activeWalk: 'mungboki.activeWalk',
  screenNotice: 'mungboki.screenNotice',
  walkIndex: 'mungboki.walks',
  /** Each walk is stored under this prefix followed by its id. */
  walkPrefix: 'mungboki.walk.',
} as const
