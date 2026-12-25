// @vitest-environment jsdom
// The walking route loads Leaflet, which needs a DOM as soon as it is imported.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import type { KeyValueStorage } from '../data/browserStorage.ts'
import { memoryStorage } from '../data/memoryStorage.ts'
import { storageActiveWalkRepository } from '../data/storageActiveWalkRepository.ts'
import { STORAGE_KEYS } from '../data/storageConfig.ts'
import { storageDogRepository } from '../data/storageDogRepository.ts'
import { storageSignInRepository } from '../data/storageSignInRepository.ts'
import { storageWalkRepository } from '../data/storageWalkRepository.ts'
import type { Dog } from '../domain/dog.ts'
import type { ActiveWalk } from '../domain/walk/activeWalk.ts'
import { distanceStepSource } from '../domain/walk/stepSource.ts'
import { fakePositions, memoryRepositories } from '../features/walk/walkFakes.ts'
import { AppShell } from './AppShell.tsx'
import { DevicesContext, RepositoriesContext, type Repositories } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

const dog: Dog = { name: '뭉치', dailyGoalKm: 2 }

const unfinished: ActiveWalk = {
  status: 'walking',
  startedAt: 1_000,
  durationMs: 60_000,
  countedUntil: 61_000,
  distanceMeters: 120,
  route: [],
}

/** The real repositories over one storage, so that opening again is a reload. */
function deviceRepositories(storage: KeyValueStorage): Repositories {
  return {
    ...memoryRepositories().repositories,
    signIn: storageSignInRepository(storage),
    dog: storageDogRepository(storage),
    walks: storageWalkRepository(storage),
    activeWalk: storageActiveWalkRepository(storage),
  }
}

function Address() {
  return <output>{useLocation().pathname}</output>
}

async function openApp(repositories: Repositories, path: string = ROUTE_PATHS.home) {
  const devices = {
    positions: fakePositions().source,
    steps: distanceStepSource,
    keepScreenAwake: () => () => {},
    now: () => 90_000,
    timezoneOffsetAt: () => 0,
    resizePhoto: async () => ({ ok: false as const, error: 'unreadable' as const }),
  }
  await act(async () => {
    render(
      <DevicesContext value={devices}>
        <RepositoriesContext value={repositories}>
          <MemoryRouter initialEntries={[path]}>
            <AppShell />
            <Address />
          </MemoryRouter>
        </RepositoriesContext>
      </DevicesContext>,
    )
  })
}

const tap = (name: string) =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name })))
// The dog form has a status of its own, so the address is found by its element.
const address = () => document.querySelector('output')?.textContent

const signedOut = (seed: Parameters<typeof memoryRepositories>[0] = {}) =>
  memoryRepositories({ ...seed, signedIn: false }).repositories

afterEach(cleanup)

describe('login (AUTH-1, AUTH-2)', () => {
  const guarded = [...Object.values(ROUTE_PATHS), '/nowhere'].filter(
    (path) => path !== ROUTE_PATHS.login,
  )

  it.each(guarded)('%s leads to the login page while signed out', async (path) => {
    await openApp(signedOut({ dog }), path)
    expect(address()).toBe(ROUTE_PATHS.login)
    expect(screen.getByRole('button', { name: '로그인' })).toBeDefined()
  })

  it('carries the logo and no input field', async () => {
    await openApp(signedOut(), ROUTE_PATHS.login)
    expect(screen.getByRole('img', { name: '멍보기' })).toBeDefined()
    expect(document.querySelector('input, textarea, select')).toBeNull()
  })

  it.each([
    { saved: undefined, path: ROUTE_PATHS.dogSetup },
    { saved: dog, path: ROUTE_PATHS.home },
  ])('leads to $path after pressing 로그인', async ({ saved, path }) => {
    await openApp(signedOut({ dog: saved }))
    await tap('로그인')
    expect(address()).toBe(path)
  })

  it('leads Home from the login route while signed in', async () => {
    await openApp(memoryRepositories({ dog }).repositories, ROUTE_PATHS.login)
    expect(address()).toBe(ROUTE_PATHS.home)
  })

  it.each([undefined, dog])('offers an unfinished walk only after login (dog: %o)', async (saved) => {
    await openApp(signedOut({ dog: saved, activeWalk: unfinished }), ROUTE_PATHS.walking)
    expect(address()).toBe(ROUTE_PATHS.login)
    expect(screen.queryByRole('button', { name: '이어서 걷기' })).toBeNull()

    await tap('로그인')
    expect(address()).toBe(ROUTE_PATHS.walking)
    expect(screen.getByRole('button', { name: '이어서 걷기' })).toBeDefined()
  })
})

describe('signed-in state on the device (AUTH-2)', () => {
  async function savedDog(storage = memoryStorage()) {
    await storageDogRepository(storage).save(dog)
    return storage
  }

  it('survives a reload', async () => {
    const storage = await savedDog()
    await openApp(deviceRepositories(storage))
    await tap('로그인')
    cleanup()
    await openApp(deviceRepositories(storage))
    expect(address()).toBe(ROUTE_PATHS.home)
  })

  it('counts as signed out when it cannot be read', async () => {
    const storage = await savedDog()
    storage.items.set(STORAGE_KEYS.signedIn, '{')
    await openApp(deviceRepositories(storage))
    expect(address()).toBe(ROUTE_PATHS.login)
  })

  it('signs in for this visit when it cannot be saved', async () => {
    const storage = await savedDog()
    const full = {
      ...storage,
      setItem: () => {
        throw new DOMException('no room', 'QuotaExceededError')
      },
    }
    await openApp(deviceRepositories(full))
    await tap('로그인')
    expect(address()).toBe(ROUTE_PATHS.home)
    expect(storage.items.has(STORAGE_KEYS.signedIn)).toBe(false)
  })
})

describe('logout (AUTH-3)', () => {
  async function signedInDevice() {
    const storage = memoryStorage()
    await storageSignInRepository(storage).signIn()
    await storageDogRepository(storage).save(dog)
    await storageWalkRepository(storage).save({
      id: '500',
      startedAt: 500,
      durationMs: 600_000,
      distanceMeters: 800,
      route: [],
      goalMetersAtFinish: 2_000,
    })
    return storage
  }

  const records = (storage: ReturnType<typeof memoryStorage>) =>
    [...storage.items].filter(([key]) => key !== STORAGE_KEYS.signedIn)

  it('returns to the login page and leaves every record', async () => {
    const storage = await signedInDevice()
    await openApp(deviceRepositories(storage), ROUTE_PATHS.dog)
    // Saved after opening: an unfinished walk found on open would lead away from My dog.
    await storageActiveWalkRepository(storage).save(unfinished)
    const before = records(storage)

    await tap('로그아웃')
    expect(address()).toBe(ROUTE_PATHS.login)
    expect(storage.items.has(STORAGE_KEYS.signedIn)).toBe(false)
    expect(records(storage)).toEqual(before)

    await tap('로그인')
    expect(address()).toBe(ROUTE_PATHS.walking)
  })

  it('stays signed in and says so when the state cannot be cleared', async () => {
    const storage = await signedInDevice()
    const stuck = {
      ...storage,
      removeItem: () => {
        throw new DOMException('blocked', 'SecurityError')
      },
    }
    await openApp(deviceRepositories(stuck), ROUTE_PATHS.dog)
    await tap('로그아웃')
    expect(address()).toBe(ROUTE_PATHS.dog)
    expect(screen.getByRole('alert').textContent).toContain('로그아웃하지 못했어요')
    expect(storage.items.has(STORAGE_KEYS.signedIn)).toBe(true)
  })
})
