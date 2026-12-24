import { describe, expect, it } from 'vitest'
import { paceMinutesPerKm } from './pace.ts'
import { WALK_CONFIG } from './walkConfig.ts'

describe('pace', () => {
  it('is minutes per kilometre', () => {
    expect(paceMinutesPerKm(30 * 60_000, 2000)).toBe(15)
  })

  it('is undefined below the smallest distance', () => {
    expect(paceMinutesPerKm(60_000, 0)).toBeUndefined()
    expect(paceMinutesPerKm(60_000, WALK_CONFIG.minPaceDistanceMeters - 1)).toBeUndefined()
    expect(paceMinutesPerKm(60_000, WALK_CONFIG.minPaceDistanceMeters)).toBeDefined()
  })
})
