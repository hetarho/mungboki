// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ActiveWalk } from '../domain/walk/activeWalk.ts'
import { distanceStepSource, type StepSource } from '../domain/walk/stepSource.ts'
import { fakePositions, memoryRepositories } from '../features/walk/walkFakes.ts'
import { AppShell } from './AppShell.tsx'
import { DevicesContext, RepositoriesContext } from './composition.ts'
import { ROUTE_PATHS, walkResultPath } from './routePaths.ts'

// The map is Leaflet's own business, and it cannot lay itself out without a real page.
vi.mock('../ui/RouteMap.tsx', () => ({ RouteMap: () => null }))

const dog = { name: '뭉치', dailyGoalKm: 2 }

const unfinished: ActiveWalk = {
  status: 'walking',
  startedAt: 1_000,
  durationMs: 60_000,
  countedUntil: 61_000,
  distanceMeters: 120,
  route: [],
}

function Address() {
  const { pathname, search } = useLocation()
  return <output>{pathname + search}</output>
}

async function openApp(
  memory: ReturnType<typeof memoryRepositories>,
  path: string,
  { positions = fakePositions(), steps = distanceStepSource as StepSource } = {},
) {
  const devices = {
    positions: positions.source,
    steps,
    keepScreenAwake: () => () => {},
    now: () => 90_000,
    timezoneOffsetAt: () => 0,
    resizePhoto: async () => ({ ok: false as const, error: 'unreadable' as const }),
  }
  await act(async () => {
    render(
      <DevicesContext value={devices}>
        <RepositoriesContext value={memory.repositories}>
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
const address = () => screen.getByRole('status').textContent
const stat = (label: string) => screen.getByText(label).nextElementSibling?.textContent

afterEach(cleanup)

describe('opening the app with an unfinished walk (WALK-7)', () => {
  it('offers to continue or finish, and finishing opens the result route', async () => {
    const memory = memoryRepositories({ dog, activeWalk: unfinished })
    await openApp(memory, ROUTE_PATHS.home)
    expect(address()).toBe(ROUTE_PATHS.walking)
    expect(screen.getByRole('button', { name: '이어서 걷기' })).toBeDefined()

    await tap('여기까지 저장하기')
    expect(address()).toBe(walkResultPath('1000'))
    expect(screen.getByRole('heading', { name: '산책 결과' })).toBeDefined()
    expect(screen.getByText('0.12')).toBeDefined()
    expect(memory.savedWalks()).toMatchObject([{ id: '1000', distanceMeters: 120 }])
    expect(memory.savedActiveWalk()).toBeNull()
  })

  it('stays where it was opened when there is no unfinished walk', async () => {
    await openApp(memoryRepositories({ dog }), ROUTE_PATHS.home)
    expect(address()).toBe(ROUTE_PATHS.home)
  })
})

describe("dog's steps of a walk (WALK-16)", () => {
  const kong = { name: '콩', dailyGoalKm: 2, observedStepRatio: 3 }

  it('are saved with the ratio in force, which a later change leaves alone', async () => {
    const memory = memoryRepositories({ dog: kong, activeWalk: { ...unfinished, distanceMeters: 700 } })
    await openApp(memory, ROUTE_PATHS.walking)
    await tap('여기까지 저장하기')
    expect(memory.savedWalks()).toMatchObject([{ ownerSteps: 1_000, stepRatio: 3 }])
    expect(stat('콩의 걸음')).toBe('약 3,000 멍보')

    cleanup()
    const changed = { ...kong, observedStepRatio: 5 }
    await openApp(
      memoryRepositories({ dog: changed, walks: memory.savedWalks() }),
      walkResultPath('1000'),
    )
    expect(stat('콩의 걸음')).toBe('약 3,000 멍보')
    expect(screen.getByText('내 걸음 약 1,000 × 3')).toBeDefined()
  })

  it('come from whatever step source the composition point hands out (ARCH-3)', async () => {
    const counter: StepSource = { stepsOf: ({ durationMs }) => durationMs / 100 }
    const positions = fakePositions()
    const memory = memoryRepositories({ dog: kong, activeWalk: unfinished })
    await openApp(memory, ROUTE_PATHS.walking, { positions, steps: counter })

    await tap('이어서 걷기')
    await act(async () =>
      positions.emit({
        ok: true,
        value: { latitude: 37.5, longitude: 127, accuracyMeters: 5, timestamp: 90_000 },
      }),
    )
    expect(stat('콩의 걸음')).toBe('약 1,800 멍보')

    await tap('산책 끝내기')
    expect(memory.savedWalks()).toMatchObject([{ ownerSteps: 600, stepRatio: 3 }])
    expect(stat('콩의 걸음')).toBe('약 1,800 멍보')
    expect(screen.getByText('내 걸음 약 600 × 3')).toBeDefined()
  })
})
