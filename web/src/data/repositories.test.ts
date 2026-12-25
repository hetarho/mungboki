import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Dog } from '../domain/dog.ts'
import type { ActiveWalk } from '../domain/walk/activeWalk.ts'
import type { Walk } from '../domain/walk/walk.ts'
import { browserStorage, type KeyValueStorage } from './browserStorage.ts'
import { memoryStorage } from './memoryStorage.ts'
import { SCHEMA_VERSION, STORAGE_KEYS } from './storageConfig.ts'
import { storageActiveWalkRepository } from './storageActiveWalkRepository.ts'
import { storageDogRepository } from './storageDogRepository.ts'
import { storageSignInRepository } from './storageSignInRepository.ts'
import { storageWalkRepository } from './storageWalkRepository.ts'

/** Refuses writes to the keys `isFull` picks, as a browser does when its quota is used up. */
function fullStorage(isFull: (key: string) => boolean = () => true) {
  const storage = memoryStorage()
  return {
    ...storage,
    setItem: (key: string, value: string) => {
      if (isFull(key)) throw new DOMException('no room', 'QuotaExceededError')
      storage.setItem(key, value)
    },
    get length() {
      return storage.length
    },
  }
}

const envelope = (data: unknown, version = SCHEMA_VERSION) => JSON.stringify({ version, data })

const point = { latitude: 37.5, longitude: 127, accuracyMeters: 8, timestamp: 1_000 }
const dog: Dog = {
  name: '뭉치',
  breed: '푸들',
  birthYear: 2020,
  photoDataUrl: 'data:image/jpeg;base64,AA==',
  dailyGoalKm: 2,
}
const walk: Walk = {
  id: 'first',
  startedAt: 1_000,
  durationMs: 600_000,
  distanceMeters: 812.5,
  route: [point],
  goalMetersAtFinish: 2_000,
}
const later: Walk = { ...walk, id: 'second', startedAt: 2_000 }
const activeWalk: ActiveWalk = {
  status: 'walking',
  startedAt: 1_000,
  durationMs: 5_000,
  countedUntil: 6_000,
  distanceMeters: 12,
  route: [point],
}

/** Each single-value kind behind one shape, so the storage rules run against all of them. */
const kinds = [
  {
    kind: 'dog',
    key: STORAGE_KEYS.dog,
    sample: dog,
    broken: { ...dog, name: ' ' },
    open: (storage: KeyValueStorage) => {
      const repository = storageDogRepository(storage)
      return { load: () => repository.load(), save: () => repository.save(dog) }
    },
  },
  {
    kind: 'walk',
    key: STORAGE_KEYS.walkPrefix + walk.id,
    sample: walk,
    broken: { ...walk, route: [{ ...point, latitude: 'north' }] },
    open: (storage: KeyValueStorage) => {
      const repository = storageWalkRepository(storage)
      return { load: () => repository.find(walk.id), save: () => repository.save(walk) }
    },
  },
  {
    kind: 'active walk',
    key: STORAGE_KEYS.activeWalk,
    sample: activeWalk,
    broken: { ...activeWalk, status: 'finished' },
    open: (storage: KeyValueStorage) => {
      const repository = storageActiveWalkRepository(storage)
      return { load: () => repository.load(), save: () => repository.save(activeWalk) }
    },
  },
]

afterEach(() => vi.unstubAllGlobals())

describe.each(kinds)('stored $kind', ({ key, sample, broken, open }) => {
  it('is null before anything is saved, then round-trips', async () => {
    const repository = open(memoryStorage())
    expect(await repository.load()).toEqual({ ok: true, value: null })
    expect(await repository.save()).toEqual({ ok: true, value: undefined })
    expect(await repository.load()).toEqual({ ok: true, value: sample })
  })

  it('carries the schema version', async () => {
    const storage = memoryStorage()
    await open(storage).save()
    expect(JSON.parse(storage.items.get(key) ?? 'null')).toEqual({ version: SCHEMA_VERSION, data: sample })
  })

  it.each([
    ['not JSON', '{'],
    ['without a version', JSON.stringify(sample)],
    ['of a wrong shape', envelope(broken)],
    ['of an unknown older version', envelope(sample, 0)],
  ])('rejects a value %s, and lets a save replace it', async (_, raw) => {
    const storage = memoryStorage()
    storage.items.set(key, raw)
    const repository = open(storage)
    expect(await repository.load()).toEqual({ ok: false, error: 'invalid' })
    await repository.save()
    expect(await repository.load()).toEqual({ ok: true, value: sample })
  })

  it('reports a newer version and does not overwrite it', async () => {
    const storage = memoryStorage()
    const newer = envelope({ unknown: true }, SCHEMA_VERSION + 1)
    storage.items.set(key, newer)
    const repository = open(storage)
    expect(await repository.load()).toEqual({ ok: false, error: 'newerVersion' })
    expect(await repository.save()).toEqual({ ok: false, error: 'newerVersion' })
    expect(storage.items.get(key)).toBe(newer)
  })

  it('returns a failure when storage is full', async () => {
    expect(await open(fullStorage()).save()).toEqual({ ok: false, error: 'full' })
  })

  it('returns a failure when the browser blocks storage', async () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    const repository = open(browserStorage)
    expect(await repository.load()).toEqual({ ok: false, error: 'unavailable' })
    expect(await repository.save()).toEqual({ ok: false, error: 'unavailable' })
  })
})

describe('stored dog', () => {
  const loadStored = (data: unknown) => {
    const storage = memoryStorage()
    storage.items.set(STORAGE_KEYS.dog, envelope(data))
    return storageDogRepository(storage).load()
  }
  const before = { name: '뭉치', dailyGoalKm: 2 }

  it.each([before, { ...before, breed: '' }, { ...before, breed: '말티 푸' }])(
    'loads one saved before weight was asked: %o',
    async (stored) => {
      expect(await loadStored(stored)).toEqual({ ok: true, value: stored })
    },
  )

  it.each([{ weightKg: 0.4 }, { weightKg: '3' }, { observedStepRatio: 10.1 }])(
    'reports %o as unreadable',
    async (field) => {
      expect(await loadStored({ ...before, ...field })).toEqual({ ok: false, error: 'invalid' })
    },
  )
})

describe('walks stored before steps were recorded', () => {
  it('still load, finished and unfinished', async () => {
    const storage = memoryStorage()
    storage.items.set(STORAGE_KEYS.walkIndex, envelope([walk.id]))
    storage.items.set(STORAGE_KEYS.walkPrefix + walk.id, envelope(walk))
    storage.items.set(STORAGE_KEYS.activeWalk, envelope(activeWalk))
    expect(await storageWalkRepository(storage).list()).toEqual({
      ok: true,
      value: { walks: [walk], unreadable: [] },
    })
    expect(await storageActiveWalkRepository(storage).load()).toEqual({ ok: true, value: activeWalk })
  })
})

describe('stored walk steps', () => {
  const stored = async (fields: object) => {
    const storage = memoryStorage()
    storage.items.set(STORAGE_KEYS.walkPrefix + walk.id, envelope({ ...walk, ...fields }))
    return storageWalkRepository(storage).find(walk.id)
  }

  it('are kept with the ratio', async () => {
    const fields = { ownerSteps: 1_160, stepRatio: 3.2 }
    expect(await stored(fields)).toEqual({ ok: true, value: { ...walk, ...fields } })
  })

  it.each([{ ownerSteps: -1 }, { ownerSteps: 1.5 }, { stepRatio: 0 }, { stepRatio: '3.2' }])(
    'report %o as unreadable',
    async (field) => {
      expect(await stored(field)).toEqual({ ok: false, error: 'invalid' })
    },
  )
})

describe('sign-in state', () => {
  const signedIn = { ok: true, value: true }
  const signedOut = { ok: true, value: false }

  it('is kept from sign-in until sign-out', async () => {
    const storage = memoryStorage()
    const repository = storageSignInRepository(storage)
    expect(await repository.isSignedIn()).toEqual(signedOut)
    await repository.signIn()
    expect(await storageSignInRepository(storage).isSignedIn()).toEqual(signedIn)
    expect(JSON.parse(storage.items.get(STORAGE_KEYS.signedIn) ?? 'null')).toEqual({
      version: SCHEMA_VERSION,
      data: true,
    })
    expect(await repository.signOut()).toEqual({ ok: true, value: undefined })
    expect(await repository.isSignedIn()).toEqual(signedOut)
  })

  it.each([
    ['{', 'invalid'],
    [envelope(false), 'invalid'],
    [envelope(true, SCHEMA_VERSION + 1), 'newerVersion'],
  ])('reports %s as unreadable', async (raw, error) => {
    const storage = memoryStorage()
    storage.items.set(STORAGE_KEYS.signedIn, raw)
    expect(await storageSignInRepository(storage).isSignedIn()).toEqual({ ok: false, error })
  })

  it('returns a failure when it cannot be saved', async () => {
    expect(await storageSignInRepository(fullStorage()).signIn()).toEqual({ ok: false, error: 'full' })
  })
})

describe('active walk', () => {
  it('is gone after clear', async () => {
    const repository = storageActiveWalkRepository(memoryStorage())
    await repository.save(activeWalk)
    expect(await repository.clear()).toEqual({ ok: true, value: undefined })
    expect(await repository.load()).toEqual({ ok: true, value: null })
  })

  it('is not cleared when a newer app wrote it', async () => {
    const storage = memoryStorage()
    storage.items.set(STORAGE_KEYS.activeWalk, envelope(activeWalk, SCHEMA_VERSION + 1))
    const repository = storageActiveWalkRepository(storage)
    expect(await repository.clear()).toEqual({ ok: false, error: 'newerVersion' })
    expect(storage.items.has(STORAGE_KEYS.activeWalk)).toBe(true)
  })
})

describe('walk list', () => {
  async function savedTwice(storage = memoryStorage()) {
    const repository = storageWalkRepository(storage)
    await repository.save(walk)
    await repository.save(later)
    return { storage, repository }
  }

  it('lists newest first and replaces a walk saved again', async () => {
    const { repository } = await savedTwice()
    const longer = { ...walk, distanceMeters: 900 }
    await repository.save(longer)
    expect(await repository.list()).toEqual({ ok: true, value: { walks: [later, longer], unreadable: [] } })
  })

  it.each([
    ['{', 'invalid'],
    [envelope(walk, SCHEMA_VERSION + 1), 'newerVersion'],
  ])('keeps the other walks when one is %s', async (raw, error) => {
    const { storage, repository } = await savedTwice()
    storage.items.set(STORAGE_KEYS.walkPrefix + walk.id, raw)
    expect(await repository.list()).toEqual({
      ok: true,
      value: { walks: [later], unreadable: [{ id: walk.id, error }] },
    })
  })

  it('rebuilds a broken index from the stored walks', async () => {
    const { storage, repository } = await savedTwice()
    storage.items.set(STORAGE_KEYS.walkIndex, '{')
    const third = { ...walk, id: 'third', startedAt: 3_000 }
    await repository.save(third)
    expect(await repository.list()).toEqual({ ok: true, value: { walks: [third, later, walk], unreadable: [] } })
  })

  it('writes nothing over an index from a newer version', async () => {
    const storage = memoryStorage()
    const newer = envelope([], SCHEMA_VERSION + 1)
    storage.items.set(STORAGE_KEYS.walkIndex, newer)
    const repository = storageWalkRepository(storage)
    expect(await repository.list()).toEqual({ ok: false, error: 'newerVersion' })
    expect(await repository.save(walk)).toEqual({ ok: false, error: 'newerVersion' })
    expect([...storage.items]).toEqual([[STORAGE_KEYS.walkIndex, newer]])
  })

  it('leaves no unlisted walk behind when the index does not fit', async () => {
    const storage = fullStorage((key) => key === STORAGE_KEYS.walkIndex)
    expect(await storageWalkRepository(storage).save(walk)).toEqual({ ok: false, error: 'full' })
    expect([...storage.items]).toEqual([])
  })
})
