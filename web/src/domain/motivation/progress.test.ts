import { describe, expect, it } from 'vitest'
import { bestWalkMeters, dayProgress, todayDogSteps, weekDistanceMeters } from './progress.ts'
import { koreaOffset, koreaTime, walkOn } from './walkFixture.ts'

const walks = [walkOn(20, 4_000), walkOn(21, 1_000), walkOn(24, 700, 8), walkOn(24, 550, 19)]

describe('goal progress (MOTIVE-3)', () => {
  it('measures the walks of that day against the goal', () => {
    expect(dayProgress(walks, 2_000, koreaTime(24, 23), koreaOffset)).toEqual({
      distanceMeters: 1_250,
      goalMeters: 2_000,
      percent: 62,
      goalMet: false,
      stamped: true,
    })
  })

  it('is met from the goal distance on', () => {
    expect(dayProgress(walks, 1_250, koreaTime(24), koreaOffset)).toMatchObject({
      percent: 100,
      goalMet: true,
    })
  })

  it('is empty on a day without walks', () => {
    expect(dayProgress(walks, 2_000, koreaTime(22), koreaOffset)).toMatchObject({
      distanceMeters: 0,
      percent: 0,
      stamped: false,
    })
  })
})

describe('week total and best walk (MOTIVE-8)', () => {
  it('totals the walks from Monday to Sunday of the current week', () => {
    expect(weekDistanceMeters(walks, koreaTime(24), koreaOffset)).toBe(2_250)
    expect(weekDistanceMeters(walks, koreaTime(28), koreaOffset)).toBe(0)
  })

  it('takes the best single walk of all time, not of a day', () => {
    expect(bestWalkMeters(walks)).toBe(4_000)
    expect(bestWalkMeters([])).toBe(0)
  })
})

describe("today's dog steps (MOTIVE-8, WALK-16)", () => {
  const walked = (date: number, hour: number, ownerSteps?: number, stepRatio?: number) => ({
    startedAt: koreaTime(date, hour),
    ownerSteps,
    stepRatio,
  })

  it("sums today's walks, each with its own saved ratio", () => {
    const list = [walked(24, 0, 1_000, 1.5), walked(24, 23, 333, 2.2)]
    expect(todayDogSteps(list, koreaTime(24, 15), koreaOffset)).toBe(1_500 + 733)
  })

  it('adds nothing for other days and walks without steps or ratio', () => {
    const list = [
      walked(23, 23, 1_000, 1.5),
      walked(25, 0, 1_000, 1.5),
      walked(24, 9, undefined, 1.5),
      walked(24, 10, 1_000),
    ]
    expect(todayDogSteps(list, koreaTime(24, 15), koreaOffset)).toBe(0)
  })
})
