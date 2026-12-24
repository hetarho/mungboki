import { describe, expect, it } from 'vitest'
import { signalState } from './signalState.ts'
import { pointAt } from './trackPointFixture.ts'
import { WALK_CONFIG } from './walkConfig.ts'

describe('signal state (WALK-5)', () => {
  const lostAfter = WALK_CONFIG.signalLostAfterMs

  it('is lost before the first reading', () => {
    expect(signalState(null, 0)).toBe('lost')
  })

  it('follows the accuracy of a recent reading', () => {
    expect(signalState(pointAt(0, 0, WALK_CONFIG.weakAccuracyMeters), 1000)).toBe('good')
    expect(signalState(pointAt(0, 0, WALK_CONFIG.weakAccuracyMeters + 1), 1000)).toBe('weak')
  })

  it('is lost once readings stop arriving', () => {
    expect(signalState(pointAt(0, 0), lostAfter)).toBe('good')
    expect(signalState(pointAt(0, 0), lostAfter + 1)).toBe('lost')
  })
})
