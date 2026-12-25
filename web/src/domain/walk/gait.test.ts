import { describe, expect, it } from 'vitest'
import { gaitOf } from './gait.ts'

const MINUTE = 60_000

describe('gait (WALK-3)', () => {
  // Mostly distances where a pace of exactly 20 or 12 is computed as slightly more or less.
  it.each([
    { meters: 50, at20: 60_000, at12: 36_000 },
    { meters: 64.1, at20: 76_920, at12: 46_152 },
    { meters: 64.4, at20: 77_280, at12: 46_368 },
    { meters: 235, at20: 282_000, at12: 169_200 },
    { meters: 1000, at20: 20 * MINUTE, at12: 12 * MINUTE },
  ])('changes just past 20 and 12 minutes per km over $meters m', ({ meters, at20, at12 }) => {
    expect(gaitOf(at20 + 1, meters)).toBe('unhurried')
    expect(gaitOf(at20, meters)).toBe('trotting')
    expect(gaitOf(at20 - 1, meters)).toBe('trotting')
    expect(gaitOf(at12 + 1, meters)).toBe('trotting')
    expect(gaitOf(at12, meters)).toBe('trotting')
    expect(gaitOf(at12 - 1, meters)).toBe('dashing')
  })

  it('is undefined until the walk is 50 m long', () => {
    expect(gaitOf(MINUTE, 49)).toBeUndefined()
    expect(gaitOf(MINUTE, 50)).toBe('trotting')
  })
})
