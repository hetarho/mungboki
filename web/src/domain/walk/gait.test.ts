import { describe, expect, it } from 'vitest'
import { gaitOf } from './gait.ts'

const MINUTE = 60_000

describe('gait (WALK-3)', () => {
  it.each([
    ['slower than 20 minutes per km', 20 * MINUTE + 1, 'unhurried'],
    ['exactly 20 minutes per km', 20 * MINUTE, 'trotting'],
    ['exactly 12 minutes per km', 12 * MINUTE, 'trotting'],
    ['faster than 12 minutes per km', 12 * MINUTE - 1, 'dashing'],
  ])('%s', (_, durationMs, gait) => {
    expect(gaitOf(durationMs, 1000)).toBe(gait)
  })

  it('is undefined until the walk is 50 m long', () => {
    expect(gaitOf(MINUTE, 49)).toBeUndefined()
    expect(gaitOf(MINUTE, 50)).toBe('trotting')
  })
})
