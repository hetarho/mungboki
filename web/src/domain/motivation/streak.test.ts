import { describe, expect, it } from 'vitest'
import { walkStreak } from './streak.ts'
import { koreaOffset, koreaTime, walkOn } from './walkFixture.ts'

const streakOn = (date: number, walks: ReturnType<typeof walkOn>[]) =>
  walkStreak(walks, koreaTime(date), koreaOffset)

describe('streak (MOTIVE-4)', () => {
  const walks = [walkOn(19), walkOn(20), walkOn(21)]

  it('is empty without walks', () => {
    expect(streakOn(24, [])).toEqual({ current: 0, best: 0 })
  })

  it('counts consecutive stamped days ending today', () => {
    expect(streakOn(21, walks)).toEqual({ current: 3, best: 3 })
  })

  it('is not broken by a today that has no stamp yet', () => {
    expect(streakOn(22, walks)).toEqual({ current: 3, best: 3 })
    expect(streakOn(22, [...walks, walkOn(22, 100)])).toEqual({ current: 3, best: 3 })
  })

  it('is broken by a missed day, and keeps the best', () => {
    expect(streakOn(23, walks)).toEqual({ current: 0, best: 3 })
  })

  it('starts again at 1 with the next stamp', () => {
    expect(streakOn(23, [...walks, walkOn(23)])).toEqual({ current: 1, best: 3 })
  })

  it('takes a day under the minimum distance as missed', () => {
    expect(streakOn(23, [...walks, walkOn(22, 100), walkOn(23)])).toEqual({ current: 1, best: 3 })
  })
})
