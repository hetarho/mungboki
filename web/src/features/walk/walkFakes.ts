// Test fixtures: the walking screen's outside world, kept in memory.
import type { Dog, DogRepository } from '../../domain/dog.ts'
import type { Result } from '../../domain/result.ts'
import type { SignInRepository } from '../../domain/signIn.ts'
import type { StorageError } from '../../domain/storageError.ts'
import type { ActiveWalk, ActiveWalkRepository } from '../../domain/walk/activeWalk.ts'
import type { PositionSource } from '../../domain/walk/positionSource.ts'
import type { ScreenNoticeRepository } from '../../domain/walk/screenNotice.ts'
import type { Walk, WalkList, WalkRepository } from '../../domain/walk/walk.ts'

type Listener = Parameters<PositionSource['watch']>[0]

const done = { ok: true, value: undefined } as const

export function fakePositions() {
  const listeners = new Set<Listener>()
  const source: PositionSource = {
    watch(listener) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
  return {
    source,
    emit: (reading: Parameters<Listener>[0]) => listeners.forEach((listener) => listener(reading)),
    isWatched: () => listeners.size > 0,
  }
}

export function memoryRepositories(seed: {
  dog?: Dog
  walks?: Walk[]
  unreadable?: WalkList['unreadable']
  activeWalk?: ActiveWalk
  walkSaveError?: StorageError
  /** Signed in unless a test says otherwise. */
  signedIn?: boolean
} = {}) {
  const walks = [...(seed.walks ?? [])]
  let activeWalk: ActiveWalk | null = seed.activeWalk ?? null
  let noticed = false
  let signedIn = seed.signedIn ?? true

  const signIn: SignInRepository = {
    isSignedIn: async () => ({ ok: true, value: signedIn }),
    async signIn() {
      signedIn = true
      return done
    },
    async signOut() {
      signedIn = false
      return done
    },
  }
  const dog: DogRepository = {
    load: async () => ({ ok: true, value: seed.dog ?? null }),
    save: async () => done,
  }
  const walkRepository: WalkRepository = {
    list: async () => ({ ok: true, value: { walks: [...walks], unreadable: seed.unreadable ?? [] } }),
    find: async (id) => ({ ok: true, value: walks.find((walk) => walk.id === id) ?? null }),
    async save(walk): Promise<Result<void, StorageError>> {
      if (seed.walkSaveError) return { ok: false, error: seed.walkSaveError }
      const position = walks.findIndex(({ id }) => id === walk.id)
      if (position === -1) walks.push(walk)
      else walks[position] = walk
      return done
    },
  }
  const activeWalkRepository: ActiveWalkRepository = {
    load: async () => ({ ok: true, value: activeWalk }),
    async save(next) {
      activeWalk = structuredClone(next)
      return done
    },
    async clear() {
      activeWalk = null
      return done
    },
  }
  const screenNotice: ScreenNoticeRepository = {
    isAcknowledged: async () => ({ ok: true, value: noticed }),
    async acknowledge() {
      noticed = true
      return done
    },
  }

  return {
    repositories: { signIn, dog, walks: walkRepository, activeWalk: activeWalkRepository, screenNotice },
    savedWalks: () => walks,
    savedActiveWalk: () => activeWalk,
  }
}
