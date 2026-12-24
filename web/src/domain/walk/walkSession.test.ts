import { describe, expect, it } from 'vitest'
import { pointAt } from './trackPointFixture.ts'
import {
  IDLE_WALK_SESSION,
  restoreWalkSession,
  walkSessionReducer,
  type WalkSession,
  type WalkSessionEvent,
} from './walkSession.ts'

function run(events: WalkSessionEvent[], from: WalkSession = IDLE_WALK_SESSION): WalkSession {
  return events.reduce(walkSessionReducer, from)
}

function live(session: WalkSession) {
  if (session.status !== 'walking' && session.status !== 'paused') {
    throw new Error(`not a live session: ${session.status}`)
  }
  return session
}

const started: WalkSessionEvent = { type: 'started', at: 0 }
const paused = (seconds: number): WalkSessionEvent => ({ type: 'paused', at: seconds * 1000 })
const resumed = (seconds: number): WalkSessionEvent => ({ type: 'resumed', at: seconds * 1000 })
const finished = (seconds: number): WalkSessionEvent => ({ type: 'finished', at: seconds * 1000 })
const tick = (seconds: number): WalkSessionEvent => ({ type: 'tick', at: seconds * 1000 })
const hidden = (seconds: number): WalkSessionEvent => ({ type: 'hidden', at: seconds * 1000 })
const shown = (seconds: number): WalkSessionEvent => ({ type: 'shown', at: seconds * 1000 })
const at = (northMeters: number, seconds: number, accuracyMeters?: number): WalkSessionEvent => ({
  type: 'positionReceived',
  point: pointAt(northMeters, seconds, accuracyMeters),
})

/** Distance counted over readings given as [north meters, seconds, accuracy]. */
function walked(readings: [number, number, number?][]): number {
  return live(run([started, ...readings.map((reading) => at(...reading))])).distanceMeters
}

describe('walk session transitions (WALK-1)', () => {
  it('goes start, walking, paused, walking, finished', () => {
    const walking = run([started])
    const onPause = run([paused(10)], walking)
    const again = run([resumed(20)], onPause)
    expect(walking.status).toBe('walking')
    expect(onPause.status).toBe('paused')
    expect(again.status).toBe('walking')
    expect(run([finished(30)], again).status).toBe('finished')
  })

  it('finishes from a pause', () => {
    expect(run([started, paused(10), finished(60)])).toMatchObject({
      status: 'finished',
      durationMs: 10_000,
    })
  })

  it('returns the unchanged state for an invalid transition', () => {
    const cases: [WalkSession, WalkSessionEvent[]][] = [
      [IDLE_WALK_SESSION, [paused(1), resumed(1), finished(1), tick(1), at(0, 1)]],
      [run([started]), [{ type: 'started', at: 5000 }, resumed(5)]],
      [run([started, paused(1)]), [{ type: 'started', at: 5000 }, paused(5), tick(5)]],
      [
        run([started, finished(1)]),
        [started, paused(5), resumed(5), finished(5), tick(5), at(9, 5)],
      ],
    ]
    for (const [state, events] of cases) {
      for (const event of events) expect(walkSessionReducer(state, event)).toBe(state)
    }
  })
})

describe('walk distance (WALK-2)', () => {
  it('adds the steps of a steady walk and records its route', () => {
    const session = live(run([started, at(0, 0), at(5, 4), at(10, 8), at(15, 12)]))
    expect(session.distanceMeters).toBeCloseTo(15, 1)
    expect(session.route).toHaveLength(4)
  })

  it('records a reading delivered twice only once', () => {
    const reading = at(5, 4)
    expect(live(run([started, at(0, 0), reading, reading])).route).toHaveLength(2)
  })

  it('keeps a point it only restarted from out of the route', () => {
    const cases: [[number, number][], number[]][] = [
      [[[0, 0], [5, 4], [300, 5], [300, 6], [6, 7], [6, 8], [10, 11]], [0, 5, 6, 10]],
      [[[200, 0], [0, 1], [0, 2], [5, 6]], [0, 5]],
      [[[0, 0], [1, 1]], []],
    ]
    for (const [readings, northMeters] of cases) {
      const session = live(run([started, ...readings.map((reading) => at(...reading))]))
      expect(session.route).toEqual(northMeters.map((north) => expect.objectContaining({
        latitude: pointAt(north, 0).latitude,
      })))
    }
  })

  it('starts the route again from the first counted point after a pause', () => {
    const session = live(
      run([started, at(0, 0), at(10, 5), paused(6), at(40, 20), resumed(60), at(80, 61), at(85, 64)]),
    )
    expect(session.route.map((point) => point.timestamp)).toEqual([0, 5000, 61_000, 64_000])
  })

  it('ignores a reading that is too inaccurate', () => {
    const session = live(run([started, at(0, 0), at(20, 5, 80), at(8, 8)]))
    expect(session.distanceMeters).toBeCloseTo(8, 1)
    expect(session.route).toHaveLength(2)
  })

  it('ignores a single impossible jump without losing the walk around it', () => {
    expect(walked([[0, 0], [300, 1], [2, 2], [4, 3], [8, 6]])).toBeCloseTo(8, 1)
  })

  it('ignores a jump that follows a long stand', () => {
    const standing: [number, number][] = Array.from({ length: 60 }, (_, second) => [0, second])
    expect(walked([...standing, [200, 60], [1, 61]])).toBe(0)
  })

  it('never adds a ride, even after stopping long enough to average out', () => {
    const ride: [number, number][] = [1, 2, 3, 4].map((second) => [second * 20, second])
    const stop: [number, number][] = Array.from({ length: 60 }, (_, index) => [80, 5 + index])
    expect(walked([[0, 0], ...ride, ...stop, [85, 68]])).toBeCloseTo(5, 1)
  })

  it('does not count from a bad first fix', () => {
    expect(walked([[200, 0], [0, 1], [0, 2], [5, 6]])).toBeCloseTo(5, 1)
  })

  it('ignores standing-still drift but keeps slow steps that add up', () => {
    expect(walked([[0, 0], [2, 1], [-1.5, 2], [1, 3], [-2, 4]])).toBe(0)
    expect(walked([[0, 0], [1, 1], [2, 2], [4, 3]])).toBeCloseTo(4, 1)
  })

  it('catches up after the signal was lost', () => {
    expect(walked([[0, 0], [60, 45]])).toBeCloseTo(60, 1)
  })

  it('ignores a repeated or older reading', () => {
    expect(walked([[0, 10], [20, 10], [20, 5]])).toBe(0)
  })
})

describe('walk time and pauses', () => {
  it('counts time only between injected timestamps while walking', () => {
    const session = run([started, tick(1), tick(10), paused(12), tick(30), resumed(100), tick(103)])
    expect(live(session).durationMs).toBe(15_000)
    expect(run([finished(105)], session)).toMatchObject({ startedAt: 0, durationMs: 17_000 })
  })

  it('adds no distance for readings or movement during a pause', () => {
    const session = live(
      run([started, at(0, 0), at(10, 5), paused(6), at(40, 20), resumed(60), at(80, 61), at(85, 64)]),
    )
    expect(session.distanceMeters).toBeCloseTo(15, 1)
  })

  it('keeps the latest reading for the signal state, paused or inaccurate', () => {
    expect(live(run([started, at(0, 1, 90)])).lastReading?.accuracyMeters).toBe(90)
    expect(live(run([started, paused(1), at(0, 2)])).lastReading?.timestamp).toBe(2000)
  })

  it('counts neither time nor movement while the page is hidden', () => {
    const before = [started, at(0, 0), at(50, 10), tick(10), hidden(12)]
    // The tick and the reading of the return arrive before the page reports being shown.
    const away = live(run([...before, tick(3612), at(5050, 3612)]))
    expect(away).toMatchObject({ durationMs: 12_000, route: [pointAt(0, 0), pointAt(50, 10)] })
    expect(away.distanceMeters).toBeCloseTo(50, 1)
    expect(away.lastReading?.timestamp).toBe(3_612_000)

    const back = live(run([shown(3613), at(5052, 3614), at(5057, 3617), tick(3618)], away))
    expect(back.durationMs).toBe(17_000)
    expect(back.distanceMeters).toBeCloseTo(55, 1)
    expect(run([hidden(3620), finished(9000)], back)).toMatchObject({ durationMs: 19_000 })
  })

  it('stays paused through a hidden page and ignores a stray shown', () => {
    const walking = run([started, tick(5)])
    expect(run([shown(60)], walking)).toBe(walking)
    const session = live(run([paused(6), hidden(7), shown(100), tick(101)], walking))
    expect(session).toMatchObject({ status: 'paused', durationMs: 6_000, suspended: false })
  })

  it('restores a saved walk without the closed time or movement', () => {
    const saved = live(run([started, at(0, 0), at(10, 5), tick(8)]))
    const restored = restoreWalkSession(saved, 600_000)
    const session = live(run([at(500, 601), at(505, 604), tick(605)], restored))
    expect(session.durationMs).toBe(13_000)
    expect(session.distanceMeters).toBeCloseTo(15, 1)
  })
})
