// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PositionFailure, PositionSource } from '../../domain/walk/positionSource.ts'
import type { TrackPoint } from '../../domain/walk/trackPoint.ts'
import { pointAt } from '../../domain/walk/trackPointFixture.ts'
import type { Walk } from '../../domain/walk/walk.ts'
import { fakePositions, memoryRepositories } from './walkFakes.ts'
import { WalkingScreen } from './WalkingScreen.tsx'

vi.mock('../../ui/RouteMap.tsx', () => ({
  RouteMap: ({ route }: { route: TrackPoint[] }) => <p>지도 점 {route.length}개</p>,
}))

const START = new Date(2026, 11, 24, 10, 0).getTime()
const dog = { name: '뭉치', dailyGoalKm: 1 }

function walkBefore(hoursAgo: number, distanceMeters: number): Walk {
  const startedAt = START - hoursAgo * 3_600_000
  return {
    id: String(startedAt),
    startedAt,
    durationMs: 60_000,
    distanceMeters,
    route: [],
    goalMetersAtFinish: 1_000,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(START)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
const tap = (name: string) =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name })))
const shows = (text: string | RegExp) => screen.queryByText(text) !== null
const stat = (label: string) => screen.getByText(label).nextElementSibling?.textContent
const progress = () => screen.getByRole('progressbar').getAttribute('aria-valuenow')

function setPageVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
}

async function open(memory = memoryRepositories({ dog }), source?: PositionSource) {
  const positions = fakePositions()
  const releaseScreen = vi.fn()
  const keepScreenAwake = vi.fn(() => releaseScreen)
  const onFinished = vi.fn()
  const view = render(
    <WalkingScreen
      {...memory.repositories}
      positions={source ?? positions.source}
      keepScreenAwake={keepScreenAwake}
      now={() => Date.now()}
      timezoneOffsetAt={(at) => new Date(at).getTimezoneOffset()}
      onFinished={onFinished}
      onLeave={() => {}}
    />,
  )
  await pass(0)

  /** A reading taken now, `northMeters` from the origin. */
  const reading = (northMeters: number, accuracyMeters = 5) =>
    act(async () =>
      positions.emit({
        ok: true,
        value: { ...pointAt(northMeters, 0, accuracyMeters), timestamp: Date.now() },
      }),
    )
  const fail = (error: PositionFailure) => act(async () => positions.emit({ ok: false, error }))
  /** Walks to `northMeters`, ten seconds after the previous reading. */
  const walkTo = async (northMeters: number) => {
    await pass(10_000)
    await reading(northMeters)
  }

  return {
    ...view,
    memory,
    positions,
    reading,
    walkTo,
    fail,
    keepScreenAwake,
    releaseScreen,
    onFinished,
  }
}

async function startWalk(memory?: ReturnType<typeof memoryRepositories>) {
  const walk = await open(memory)
  await tap('산책 시작')
  await walk.reading(0)
  return walk
}

describe('starting a walk (WALK-4)', () => {
  it('asks for location only when the start button is tapped', async () => {
    const { positions, memory } = await open()
    expect(positions.isWatched()).toBe(false)
    await tap('산책 시작')
    expect(positions.isWatched()).toBe(true)
    expect(shows('위치를 확인하고 있어요…')).toBe(true)
    await pass(5_000)
    expect(memory.savedActiveWalk()).toBeNull()
  })

  it.each([
    ['denied', '위치 권한이 꺼져 있어요'],
    ['unavailable', '지금은 위치를 찾을 수 없어요'],
  ] as const)('does not start when location is %s, and says how to allow it', async (error, title) => {
    const { fail, positions, memory } = await open()
    await tap('산책 시작')
    await fail(error)
    expect(shows(title)).toBe(true)
    expect(screen.getByRole('alert').textContent).toMatch(/위치/)
    expect(screen.getByRole('button', { name: '산책 시작' })).toBeDefined()
    expect(positions.isWatched()).toBe(false)
    expect(memory.savedActiveWalk()).toBeNull()
  })

  it('does not start when the browser has no location access', async () => {
    const unsupported: PositionSource = {
      watch(onReading) {
        onReading({ ok: false, error: 'unsupported' })
        return () => {}
      },
    }
    const { memory } = await open(undefined, unsupported)
    await tap('산책 시작')
    expect(shows('이 브라우저에서는 위치를 쓸 수 없어요')).toBe(true)
    expect(screen.getByRole('alert').textContent).toMatch(/허용해 주세요/)
    expect(shows('시간')).toBe(false)
    expect(memory.savedActiveWalk()).toBeNull()
  })
})

describe('live numbers (WALK-3)', () => {
  it('follows readings, freezes on pause and continues on resume', async () => {
    const memory = memoryRepositories({ dog, walks: [walkBefore(1, 205), walkBefore(24, 900)] })
    const { walkTo, keepScreenAwake, releaseScreen } = await startWalk(memory)
    expect(stat('거리 (km)')).toBe('0.00')
    expect(stat('페이스 (/km)')).toBe('–')
    expect(progress()).toBe('20')

    await walkTo(51)
    await walkTo(101)
    expect(stat('거리 (km)')).toBe('0.10')
    expect(stat('시간')).toBe('00:20')
    expect(stat('페이스 (/km)')).toBe('3\'18"')
    expect(shows('오늘 목표 0.30 / 1.00 km · 30%')).toBe(true)
    expect(progress()).toBe('30')
    expect(shows('지도 점 3개')).toBe(true)
    expect(keepScreenAwake).toHaveBeenCalledTimes(1)

    await tap('일시정지')
    expect(releaseScreen).toHaveBeenCalledTimes(1)
    await walkTo(151)
    await walkTo(201)
    expect(stat('거리 (km)')).toBe('0.10')
    expect(stat('시간')).toBe('00:20')
    expect(progress()).toBe('30')

    await tap('이어서 걷기')
    await walkTo(251)
    await walkTo(301)
    expect(stat('거리 (km)')).toBe('0.15')
    expect(stat('시간')).toBe('00:40')
    expect(progress()).toBe('35')
    expect(keepScreenAwake).toHaveBeenCalledTimes(2)
  })
})

describe("today's wish while walking (MOTIVE-12)", () => {
  it('is shown once the walk is under way, also during a pause', async () => {
    const memory = memoryRepositories({ dog, walks: [walkBefore(24, 900)] })
    const { reading } = await open(memory)
    expect(shows('뭉치의 오늘 소원')).toBe(false)
    await tap('산책 시작')
    await reading(0)
    expect(shows('뭉치의 오늘 소원')).toBe(true)
    expect(shows('어제보다 딱 한 걸음만 더 걷고 싶어요.')).toBe(true)
    await tap('일시정지')
    expect(shows('어제보다 딱 한 걸음만 더 걷고 싶어요.')).toBe(true)
  })

  it("becomes the new day's wish when the walk goes on past midnight", async () => {
    vi.setSystemTime(new Date(2026, 11, 22, 23, 59, 50))
    await startWalk()
    expect(shows('오늘은 15분만 같이 걷고 싶어요.')).toBe(true)
    await pass(10_000)
    expect(shows('오늘은 0.5 km만 같이 걸어요.')).toBe(true)
    expect(shows(/15분/)).toBe(false)
  })

  it('is the wish of today for a walk resumed from the day before', async () => {
    vi.setSystemTime(new Date(2026, 11, 22, 23, 0))
    const first = await startWalk()
    await first.walkTo(600)
    first.unmount()

    vi.setSystemTime(new Date(2026, 11, 23, 8, 0))
    const again = await open(first.memory)
    await tap('이어서 걷기')
    await again.reading(600)
    expect(shows('오늘은 0.5 km만 같이 걸어요.')).toBe(true)
    expect(shows(/15분/)).toBe(false)
  })
})

describe('GPS signal (WALK-5)', () => {
  it('labels good, weak and lost', async () => {
    const { reading } = await startWalk()
    expect(shows('GPS 좋음')).toBe(true)
    await reading(0, 25)
    expect(shows('GPS 약함')).toBe(true)
    await pass(16_000)
    expect(shows('GPS 끊김')).toBe(true)
    expect(stat('시간')).toBe('00:16')
    await reading(0)
    expect(shows('GPS 좋음')).toBe(true)
  })

  it('explains a permission taken away during the walk and keeps the walk', async () => {
    const { fail, reading } = await startWalk()
    await fail('unavailable')
    expect(screen.queryByRole('alert')).toBeNull()
    await fail('denied')
    expect(shows('위치 권한이 꺼져 있어요')).toBe(true)
    expect(shows('시간')).toBe(true)
    await reading(0)
    expect(shows('위치 권한이 꺼져 있어요')).toBe(false)
  })
})

describe('screen-off notice (WALK-6)', () => {
  it('is shown until it is acknowledged once', async () => {
    const memory = memoryRepositories({ dog })
    await startWalk(memory)
    expect(shows(/기록이 멈춰요/)).toBe(true)
    await tap('알겠어요')
    expect(shows(/기록이 멈춰요/)).toBe(false)

    cleanup()
    const again = await open(memory)
    await tap('이어서 걷기')
    await again.reading(0)
    expect(shows(/기록이 멈춰요/)).toBe(false)
  })
})

describe('hidden page (WALK-6)', () => {
  it('adds neither the time nor the movement of the gap to the walk', async () => {
    const { walkTo, reading, memory } = await startWalk()
    await walkTo(51)
    setPageVisibility('hidden')
    await pass(3_600_000)
    await reading(5_050)
    setPageVisibility('visible')
    expect(stat('거리 (km)')).toBe('0.05')
    expect(stat('시간')).toBe('00:10')
    expect(shows('지도 점 2개')).toBe(true)

    await reading(5_100)
    await walkTo(5_151)
    expect(stat('거리 (km)')).toBe('0.10')
    expect(stat('시간')).toBe('00:20')
    await tap('산책 끝내기')
    expect(memory.savedWalks()[0]).toMatchObject({ durationMs: 20_000 })
    expect(memory.savedWalks()[0].distanceMeters).toBeCloseTo(102, 0)
  })
})

describe('unfinished walk (WALK-7)', () => {
  it('is saved as it changes', async () => {
    const { walkTo, memory } = await startWalk()
    expect(memory.savedActiveWalk()).toMatchObject({ status: 'walking', startedAt: START })
    await walkTo(50)
    await pass(5_000)
    expect(memory.savedActiveWalk()?.distanceMeters).toBeCloseTo(50, 0)
    await tap('일시정지')
    expect(memory.savedActiveWalk()).toMatchObject({ status: 'paused', durationMs: 15_000 })
  })

  it('saves what the throttle holds when the page is hidden', async () => {
    const { walkTo, reading, memory } = await startWalk()
    await walkTo(50)
    await pass(5_000)
    await reading(55)
    expect(memory.savedActiveWalk()?.distanceMeters).toBeCloseTo(50, 0)
    setPageVisibility('hidden')
    expect(memory.savedActiveWalk()?.distanceMeters).toBeCloseTo(55, 0)
  })

  it.each([
    ['walking', false],
    ['paused', true],
  ])('is offered back after a reload left %s, and continues recording', async (_, pauses) => {
    const first = await startWalk()
    await first.walkTo(51)
    if (pauses) await tap('일시정지')
    first.unmount()
    expect(first.positions.isWatched()).toBe(false)

    await pass(600_000)
    const again = await open(first.memory)
    expect(shows('끝내지 않은 산책이 있어요')).toBe(true)
    expect(shows('0.05 km · 00:10')).toBe(true)
    expect(screen.getByRole('button', { name: '여기까지 저장하기' })).toBeDefined()

    await tap('이어서 걷기')
    await again.reading(500)
    await again.walkTo(551)
    expect(stat('거리 (km)')).toBe('0.10')
    expect(stat('시간')).toBe('00:20')
  })

  it('can be finished with what was recorded', async () => {
    const first = await startWalk()
    await first.walkTo(50)
    first.unmount()

    await pass(600_000)
    const again = await open(first.memory)
    await tap('여기까지 저장하기')
    expect(first.memory.savedWalks()).toMatchObject([
      { id: String(START), startedAt: START, durationMs: 10_000, goalMetersAtFinish: 1_000 },
    ])
    expect(first.memory.savedActiveWalk()).toBeNull()
    expect(again.onFinished).toHaveBeenCalledWith(String(START))
  })
})

describe('finishing (WALK-8)', () => {
  it('saves the walk, clears the active session and reports the saved walk', async () => {
    const { walkTo, memory, onFinished, positions, unmount } = await startWalk()
    await walkTo(50)
    await walkTo(100)
    await pass(2_000)
    await tap('산책 끝내기')

    expect(memory.savedWalks()).toHaveLength(1)
    expect(memory.savedWalks()[0]).toMatchObject({
      id: String(START),
      startedAt: START,
      durationMs: 22_000,
      goalMetersAtFinish: 1_000,
    })
    expect(memory.savedWalks()[0].distanceMeters).toBeCloseTo(100, 0)
    expect(memory.savedWalks()[0].route).toHaveLength(3)
    expect(onFinished).toHaveBeenCalledExactlyOnceWith(String(START))
    expect(positions.isWatched()).toBe(false)
    unmount()
    expect(memory.savedActiveWalk()).toBeNull()
  })

  it('records the default goal when no dog is saved', async () => {
    const memory = memoryRepositories()
    await startWalk(memory)
    await tap('산책 끝내기')
    expect(memory.savedWalks()[0]?.goalMetersAtFinish).toBe(2_000)
  })

  it('keeps the walk going when it cannot be saved', async () => {
    const memory = memoryRepositories({ dog, walkSaveError: 'full' })
    const { walkTo, onFinished } = await startWalk(memory)
    await tap('산책 끝내기')
    expect(shows(/산책을 저장하지 못했어요/)).toBe(true)
    expect(onFinished).not.toHaveBeenCalled()
    await walkTo(51)
    expect(stat('거리 (km)')).toBe('0.05')
    await pass(5_000)
    expect(memory.savedActiveWalk()?.distanceMeters).toBeCloseTo(51, 0)
  })
})
