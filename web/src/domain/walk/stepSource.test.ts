import { describe, expect, it } from 'vitest'
import { distanceStepSource } from './stepSource.ts'
import { pointAt } from './trackPointFixture.ts'
import { IDLE_WALK_SESSION, walkSessionReducer, type WalkSessionEvent } from './walkSession.ts'

const stepsOver = (distanceMeters: number) =>
  distanceStepSource.stepsOf({ distanceMeters, durationMs: 60_000 })

describe('steps derived from distance (WALK-15)', () => {
  it.each([
    { distanceMeters: 700, steps: 1_000 },
    { distanceMeters: 0, steps: 0 },
    { distanceMeters: 701.3, steps: 1_001 },
  ])('are $steps over $distanceMeters m, rounded down', ({ distanceMeters, steps }) => {
    expect(stepsOver(distanceMeters)).toBe(steps)
  })

  it('gain nothing from a pause or an ignored reading', () => {
    const reading = (northMeters: number, seconds: number, accuracyMeters?: number) =>
      ({ type: 'positionReceived', point: pointAt(northMeters, seconds, accuracyMeters) }) as const
    const events: WalkSessionEvent[] = [
      { type: 'started', at: 0 },
      reading(0, 0),
      reading(50, 10),
      // Too inaccurate, then a jump no dog walk could make.
      reading(100, 20, 80),
      reading(5_000, 21),
      { type: 'paused', at: 22_000 },
      reading(300, 100),
    ]
    const session = events.reduce(walkSessionReducer, IDLE_WALK_SESSION)
    if (session.status !== 'paused') throw new Error(session.status)
    expect(distanceStepSource.stepsOf(session)).toBe(stepsOver(50))
  })
})
