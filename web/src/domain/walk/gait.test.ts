import { describe, expect, it } from 'vitest'
import { gaitOf } from './gait.ts'

const MINUTE = 60_000

describe('gait (WALK-3)', () => {
  // 50 m and 235 m: distances whose exact limit is easily lost to rounding.
  it.each([50, 235, 1000])('changes just past 20 and 12 minutes per km over %i m', (meters) => {
    const at20 = (20 * MINUTE * meters) / 1000
    const at12 = (12 * MINUTE * meters) / 1000
    expect(gaitOf(at20 + 1, meters)).toBe('unhurried')
    expect(gaitOf(at20, meters)).toBe('trotting')
    expect(gaitOf(at12, meters)).toBe('trotting')
    expect(gaitOf(at12 - 1, meters)).toBe('dashing')
  })

  it('is undefined until the walk is 50 m long', () => {
    expect(gaitOf(MINUTE, 49)).toBeUndefined()
    expect(gaitOf(MINUTE, 50)).toBe('trotting')
  })
})
