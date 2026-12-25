// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ActiveWalk } from '../../domain/walk/activeWalk.ts'
import type { PositionFailure, PositionSource } from '../../domain/walk/positionSource.ts'
import { distanceStepSource } from '../../domain/walk/stepSource.ts'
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
      steps={distanceStepSource}
      keepScreenAwake={keepScreenAwake}
      now={() => Date.now()}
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

describe("dog's steps while walking (WALK-16)", () => {
  it('grow under the dog’s name as the owner walks', async () => {
    const weighed = { ...dog, name: '콩', breed: '말티즈', weightKg: 3 }
    const { walkTo } = await startWalk(memoryRepositories({ dog: weighed }))
    expect(stat('콩의 걸음')).toBe('약 0 멍보')

    await walkTo(51)
    expect(stat('콩의 걸음')).toBe('약 230 멍보')
    await walkTo(101)
    await walkTo(151)
    await walkTo(201)
    await walkTo(251)
    await walkTo(301)
    await walkTo(351)
    expect(stat('콩의 걸음')).toBe('약 1,603 멍보')
  })

  it('are not mentioned without a step ratio', async () => {
    const { walkTo } = await startWalk()
    await walkTo(51)
    expect(stat('거리 (km)')).toBe('0.05')
    expect(shows(/멍보|걸음|몸무게/)).toBe(false)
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

describe('finishing while the dog profile cannot be read (WALK-8)', () => {
  const kong = { ...dog, observedStepRatio: 3 }
  const unreadable = { ok: false, error: 'unavailable' } as const

  it('keeps the walk until the profile can be read, then saves it with the ratio', async () => {
    const memory = memoryRepositories({ dog: kong })
    const { walkTo, onFinished } = await startWalk(memory)
    await walkTo(51)
    const load = vi.spyOn(memory.repositories.dog, 'load').mockResolvedValue(unreadable)
    await tap('산책 끝내기')
    expect(shows(/강아지 정보를 읽지 못해서/)).toBe(true)
    expect(memory.savedWalks()).toEqual([])
    expect(memory.savedActiveWalk()).not.toBeNull()
    expect(onFinished).not.toHaveBeenCalled()

    load.mockRestore()
    await tap('산책 끝내기')
    expect(memory.savedWalks()).toMatchObject([{ goalMetersAtFinish: 1_000, stepRatio: 3 }])
    expect(memory.savedActiveWalk()).toBeNull()
    expect(onFinished).toHaveBeenCalledExactlyOnceWith(String(START))
  })

  it('saves without the dog’s steps when the owner chooses to, also after a reload', async () => {
    const memory = memoryRepositories({ dog: kong })
    const first = await startWalk(memory)
    await first.walkTo(51)
    first.unmount()

    vi.spyOn(memory.repositories.dog, 'load').mockResolvedValue(unreadable)
    const { onFinished } = await open(memory)
    await tap('여기까지 저장하기')
    expect(memory.savedWalks()).toEqual([])
    expect(memory.savedActiveWalk()).not.toBeNull()

    await tap('강아지 걸음 없이 저장하기')
    expect(memory.savedWalks()).toMatchObject([{ goalMetersAtFinish: 2_000, ownerSteps: 72 }])
    expect(memory.savedWalks()[0]).not.toHaveProperty('stepRatio')
    expect(onFinished).toHaveBeenCalledExactlyOnceWith(String(START))
  })

  it('saves without the dog’s steps as chosen, even when the profile can be read again', async () => {
    const memory = memoryRepositories({ dog: kong })
    const { walkTo } = await startWalk(memory)
    await walkTo(51)
    const load = vi.spyOn(memory.repositories.dog, 'load').mockResolvedValue(unreadable)
    await tap('산책 끝내기')
    load.mockRestore()
    await tap('강아지 걸음 없이 저장하기')
    expect(memory.savedWalks()).toMatchObject([{ goalMetersAtFinish: 2_000, ownerSteps: 72 }])
    expect(memory.savedWalks()[0]).not.toHaveProperty('stepRatio')
  })
})

describe('finishing a saved walk again (WALK-8)', () => {
  const profile = { ...dog, observedStepRatio: 3 }

  /**
   * Finishes a walk whose unfinished copy cannot be cleared, then changes the profile. The copy
   * is from 51 m and 10 s; the record has the 4 m and 4 s after it too.
   */
  async function leftBehind() {
    const memory = memoryRepositories({ dog: profile })
    const first = await startWalk(memory)
    await first.walkTo(51)
    const clear = vi
      .spyOn(memory.repositories.activeWalk, 'clear')
      .mockResolvedValue({ ok: false, error: 'unavailable' })
    await pass(2_000)
    await first.reading(55)
    await pass(2_000)
    await tap('산책 끝내기')
    expect(first.onFinished).toHaveBeenCalledTimes(1)
    expect(memory.savedActiveWalk()).toMatchObject({ durationMs: 10_000 })
    first.unmount()
    clear.mockRestore()
    vi.spyOn(memory.repositories.dog, 'load').mockResolvedValue({
      ok: true,
      value: { ...profile, observedStepRatio: 5, dailyGoalKm: 4 },
    })
    return { memory, record: structuredClone(memory.savedWalks()[0]) }
  }

  it('leaves its record as it was', async () => {
    const { memory, record } = await leftBehind()
    const { onFinished } = await open(memory)
    await tap('여기까지 저장하기')
    expect(record).toMatchObject({ stepRatio: 3, goalMetersAtFinish: 1_000, durationMs: 14_000 })
    expect(record.distanceMeters).toBeCloseTo(55, 0)
    expect(memory.savedWalks()).toEqual([record])
    expect(memory.savedActiveWalk()).toBeNull()
    expect(onFinished).toHaveBeenCalledExactlyOnceWith(String(START))
  })

  // Three seconds is less than the copy lags behind the record.
  it.each([
    ['briefly', 3, 510, 65],
    ['for longer', 10, 551, 106],
  ])('adds what was walked %s since to the whole record', async (_, seconds, to, meters) => {
    const { memory, record } = await leftBehind()
    const again = await open(memory)
    expect(shows('0.05 km · 00:14')).toBe(true)
    await tap('이어서 걷기')
    await again.reading(500)
    await pass(seconds * 1_000)
    await again.reading(to)
    await tap('산책 끝내기')
    expect(memory.savedWalks()).toHaveLength(1)
    const [extended] = memory.savedWalks()
    expect(extended).toMatchObject({
      stepRatio: 3,
      goalMetersAtFinish: 1_000,
      durationMs: record.durationMs + seconds * 1_000,
    })
    expect(extended.distanceMeters).toBeCloseTo(meters, 0)
    expect(extended.route.slice(0, record.route.length)).toEqual(record.route)
    expect(extended.route).toHaveLength(record.route.length + 2)
  })

  it('counts the walk once in today’s progress when it is continued', async () => {
    const { memory } = await leftBehind()
    const again = await open(memory)
    await tap('이어서 걷기')
    await again.reading(500)
    expect(progress()).toBe('1')
    await again.walkTo(551)
    expect(progress()).toBe('2')
  })

  it('does not write over a record that cannot be reached', async () => {
    const { memory, record } = await leftBehind()
    vi.spyOn(memory.repositories.walks, 'find').mockResolvedValue({ ok: false, error: 'unavailable' })
    await open(memory)
    expect(shows(/이미 저장한 산책인지 확인하지 못해서/)).toBe(true)
    expect(screen.queryByRole('button', { name: '이어서 걷기' })).toBeNull()
    await tap('여기까지 저장하기')
    expect(shows(/산책을 저장하지 못했어요/)).toBe(true)
    expect(memory.savedWalks()).toEqual([record])
    expect(memory.savedActiveWalk()).not.toBeNull()

    vi.mocked(memory.repositories.walks.find).mockRestore()
    await tap('여기까지 저장하기')
    expect(memory.savedWalks()).toEqual([record])
    expect(memory.savedActiveWalk()).toBeNull()
  })
})

describe('a saved walk and a copy that each hold their own route (WALK-8)', () => {
  const at = (northMeters: number, seconds: number): TrackPoint => ({
    ...pointAt(northMeters, 0),
    timestamp: START + seconds * 1_000,
  })
  const shared = [at(0, 0), at(51, 10)]
  const record: Walk = {
    id: String(START),
    startedAt: START,
    durationMs: 15_000,
    distanceMeters: 66,
    route: [...shared, at(66, 14)],
    goalMetersAtFinish: 1_500,
    ownerSteps: 94,
    stepRatio: 3,
  }
  const copyOf = (seconds: number, distanceMeters: number, ownPart: TrackPoint[]): ActiveWalk => ({
    status: 'walking',
    startedAt: START,
    durationMs: seconds * 1_000,
    countedUntil: ownPart[ownPart.length - 1].timestamp,
    distanceMeters,
    route: [...shared, ...ownPart],
  })
  const brief = copyOf(13, 61, [at(500, 600), at(510, 603)])
  const long = copyOf(30, 153, [at(500, 600), at(551, 610), at(602, 620)])
  // Its last point was reached after 14 s, so it was paused for at least 5 s.
  const paused: Walk = { ...record, durationMs: 9_000 }

  const profile = { ...dog, observedStepRatio: 5, dailyGoalKm: 4 }
  const seeded = (saved: Walk, activeWalk: ActiveWalk) =>
    memoryRepositories({ dog: profile, walks: [saved], activeWalk })
  const question = '같은 산책의 기록이 두 개예요'

  it.each([
    ['briefly', brief, '0.07 km · 00:15', 76, 15, 108],
    ['at length', long, '0.16 km · 00:30', 168, 30, 240],
  ])('are offered and saved as one when the copy was walked on %s', async (...scenario) => {
    const [, copy, offered, meters, seconds, ownerSteps] = scenario
    const memory = seeded(record, copy)
    const { onFinished } = await open(memory)
    expect(shows(offered)).toBe(true)
    await tap('여기까지 저장하기')
    expect(memory.savedWalks()).toHaveLength(1)
    const [saved] = memory.savedWalks()
    expect(saved).toMatchObject({
      route: [...record.route, ...copy.route.slice(shared.length)],
      durationMs: seconds * 1_000,
      goalMetersAtFinish: 1_500,
      stepRatio: 3,
      ownerSteps,
    })
    expect(saved.distanceMeters).toBeCloseTo(meters, 0)
    expect(memory.savedActiveWalk()).toBeNull()
    expect(onFinished).toHaveBeenCalledExactlyOnceWith(String(START))
  })

  it('stay as joined when the copy cannot be cleared and the walk is finished again', async () => {
    const memory = seeded(record, long)
    vi.spyOn(memory.repositories.activeWalk, 'clear').mockResolvedValue({
      ok: false,
      error: 'unavailable',
    })
    const first = await open(memory)
    await tap('여기까지 저장하기')
    first.unmount()
    const joined = structuredClone(memory.savedWalks())
    expect(memory.savedActiveWalk()).toEqual(long)

    await open(memory)
    expect(shows('0.16 km · 00:30')).toBe(true)
    await tap('여기까지 저장하기')
    expect(memory.savedWalks()).toEqual(joined)
  })

  it('are both shown and kept while the owner has not chosen', async () => {
    const memory = seeded(paused, brief)
    await open(memory)
    expect(shows(question)).toBe(true)
    expect(shows(/고르지 않은 기록에만 있는 길은 사라져요/)).toBe(true)
    expect(shows('0.06 km · 00:09')).toBe(true)
    expect(shows('여기에만 있는 길 약 15 m')).toBe(true)
    expect(shows('0.06 km · 00:13')).toBe(true)
    expect(shows('여기에만 있는 길 약 10 m')).toBe(true)
    expect(shows('끝내지 않은 산책이 있어요')).toBe(false)
    expect(screen.queryByRole('button', { name: '여기까지 저장하기' })).toBeNull()

    await tap('이어서 걸은 기록 남기기')
    expect(shows('끝내지 않은 산책이 있어요')).toBe(true)
    expect(screen.getByRole('button', { name: '이어서 걷기' })).toBeDefined()
    expect(memory.savedWalks()).toEqual([paused])
    expect(memory.savedActiveWalk()).toEqual(brief)
  })

  it('keep the saved one exactly when the owner chooses it', async () => {
    const memory = seeded(paused, long)
    await open(memory)
    await tap('저장한 기록 남기기')
    expect(shows('0.06 km · 00:09')).toBe(true)
    await tap('여기까지 저장하기')
    expect(memory.savedWalks()).toEqual([paused])
    expect(memory.savedActiveWalk()).toBeNull()
  })

  it('keep the copy exactly when the owner chooses it, also when it is shorter', async () => {
    const memory = seeded(paused, brief)
    await open(memory)
    await tap('이어서 걸은 기록 남기기')
    await tap('여기까지 저장하기')
    const { durationMs, distanceMeters, route } = brief
    expect(memory.savedWalks()).toEqual([
      { ...paused, durationMs, distanceMeters, route, ownerSteps: 87 },
    ])
    expect(memory.savedActiveWalk()).toBeNull()
  })

  it('replace the saved one with the chosen copy after walking on from it', async () => {
    const memory = seeded(paused, brief)
    const again = await open(memory)
    await tap('이어서 걸은 기록 남기기')
    await tap('이어서 걷기')
    await again.reading(900)
    await again.walkTo(951)
    await tap('산책 끝내기')
    expect(memory.savedWalks()).toHaveLength(1)
    const [saved] = memory.savedWalks()
    expect(saved).toMatchObject({ durationMs: 23_000, goalMetersAtFinish: 1_500, stepRatio: 3 })
    expect(saved.distanceMeters).toBeCloseTo(112, 0)
    expect(saved.route.slice(0, brief.route.length)).toEqual(brief.route)
  })

  describe('when the walk was first saved without steps (WALK-15)', () => {
    const withoutSteps = (walk: Walk): Walk => ({
      ...walk,
      ownerSteps: undefined,
      stepRatio: undefined,
    })

    it('get none by being joined', async () => {
      const memory = seeded(withoutSteps(record), brief)
      await open(memory)
      await tap('여기까지 저장하기')
      const [saved] = memory.savedWalks()
      expect(saved.route).toHaveLength(5)
      expect(saved.ownerSteps).toBeUndefined()
      expect(saved.stepRatio).toBeUndefined()
    })

    it('get none by keeping the copy', async () => {
      const memory = seeded(withoutSteps(paused), brief)
      await open(memory)
      await tap('이어서 걸은 기록 남기기')
      await tap('여기까지 저장하기')
      const [saved] = memory.savedWalks()
      expect(saved.route).toEqual(brief.route)
      expect(saved.ownerSteps).toBeUndefined()
      expect(saved.stepRatio).toBeUndefined()
    })
  })

  describe('when the record is only reached at the finish', () => {
    async function openWithoutRecord(saved: Walk) {
      const memory = seeded(saved, brief)
      const find = vi
        .spyOn(memory.repositories.walks, 'find')
        .mockResolvedValue({ ok: false, error: 'unavailable' })
      await open(memory)
      expect(shows(/이미 저장한 산책인지 확인하지 못해서/)).toBe(true)
      find.mockRestore()
      await tap('여기까지 저장하기')
      return memory
    }

    it('are joined', async () => {
      const memory = await openWithoutRecord(record)
      expect(memory.savedWalks()).toHaveLength(1)
      expect(memory.savedWalks()[0].route).toEqual([...record.route, ...brief.route.slice(2)])
      expect(memory.savedWalks()[0].distanceMeters).toBeCloseTo(76, 0)
      expect(memory.savedActiveWalk()).toBeNull()
    })

    it('are asked about, with nothing written before the owner chose', async () => {
      const memory = await openWithoutRecord(paused)
      expect(shows(question)).toBe(true)
      expect(memory.savedWalks()).toEqual([paused])
      expect(memory.savedActiveWalk()).toEqual(brief)

      await tap('이어서 걸은 기록 남기기')
      await tap('여기까지 저장하기')
      expect(memory.savedWalks()).toMatchObject([{ route: brief.route, goalMetersAtFinish: 1_500 }])
    })
  })

  it('are asked about when a record turns up during the walk, which keeps its last seconds', async () => {
    const { walkTo, memory, positions, onFinished } = await startWalk()
    await walkTo(51)
    await pass(2_000)
    const elsewhere: Walk = { ...paused, route: [at(0, 0), at(40, 9), at(66, 14)] }
    await memory.repositories.walks.save(elsewhere)
    await tap('산책 끝내기')
    expect(shows(question)).toBe(true)
    expect(positions.isWatched()).toBe(false)
    expect(onFinished).not.toHaveBeenCalled()
    expect(memory.savedWalks()).toEqual([elsewhere])
    expect(memory.savedActiveWalk()).toMatchObject({ durationMs: 12_000 })

    await tap('이어서 걸은 기록 남기기')
    await tap('여기까지 저장하기')
    expect(memory.savedWalks()).toMatchObject([{ durationMs: 12_000, stepRatio: 3 }])
    expect(onFinished).toHaveBeenCalledExactlyOnceWith(String(START))
  })

  it('are asked about only once the walk under way could be saved', async () => {
    const { walkTo, memory, positions } = await startWalk()
    await walkTo(51)
    await pass(2_000)
    const elsewhere: Walk = { ...paused, route: [at(0, 0), at(40, 9), at(66, 14)] }
    await memory.repositories.walks.save(elsewhere)
    const save = vi
      .spyOn(memory.repositories.activeWalk, 'save')
      .mockResolvedValue({ ok: false, error: 'full' })
    await tap('산책 끝내기')
    expect(shows(/산책을 저장하지 못했어요/)).toBe(true)
    expect(shows(question)).toBe(false)
    expect(positions.isWatched()).toBe(true)

    // Nothing walked is lost, before or after the failure.
    await walkTo(102)
    save.mockRestore()
    await tap('산책 끝내기')
    expect(shows(question)).toBe(true)
    expect(positions.isWatched()).toBe(false)
    expect(memory.savedWalks()).toEqual([elsewhere])
    expect(memory.savedActiveWalk()).toMatchObject({ durationMs: 22_000 })
    expect(memory.savedActiveWalk()?.route).toHaveLength(3)
  })
})
