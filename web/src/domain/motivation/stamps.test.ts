import { describe, expect, it } from 'vitest'
import { localDayOf } from './localDay.ts'
import { stampedDays, weekStamps } from './stamps.ts'
import { koreaOffset, koreaTime, walkOn } from './walkFixture.ts'

const day = (date: number) => localDayOf(koreaTime(date), koreaOffset)

describe('daily stamp (MOTIVE-2, MOTIVE-7)', () => {
  it('is earned exactly from the minimum counted distance, summed over the day', () => {
    const walks = [walkOn(21, 299.9), walkOn(22, 300), walkOn(23, 150, 8), walkOn(23, 150, 20)]
    expect(stampedDays(walks, koreaOffset)).toEqual(new Set([day(22), day(23)]))
  })

  it('counts a walk across midnight for the day it started', () => {
    const late = { startedAt: koreaTime(22, 23, 50), distanceMeters: 200 }
    const early = { startedAt: koreaTime(23, 0, 10), distanceMeters: 200 }
    expect(stampedDays([late, early], koreaOffset)).toEqual(new Set())
    expect(stampedDays([late, walkOn(22, 100), early], koreaOffset)).toEqual(new Set([day(22)]))
  })

  it('takes the local date from the offset at the start of the walk', () => {
    const walk = { startedAt: koreaTime(22, 0, 30), distanceMeters: 500 }
    expect(stampedDays([walk], () => 0)).toEqual(new Set([day(21)]))
  })
})

describe('weekly view (MOTIVE-5)', () => {
  const walks = [walkOn(20), walkOn(21), walkOn(23)]

  it('runs from Monday to Sunday of the current week with earned and today flags', () => {
    const week = weekStamps(walks, koreaTime(24), koreaOffset)
    expect(week.map((entry) => entry.earned)).toEqual([true, false, true, false, false, false, false])
    expect(week.map((entry) => entry.today)).toEqual([false, false, false, true, false, false, false])
  })

  it('keeps Sunday in the week that started the Monday before it', () => {
    const week = weekStamps(walks, koreaTime(27, 23, 59), koreaOffset)
    expect(week[0]).toEqual({ earned: true, today: false })
    expect(week[6]).toEqual({ earned: false, today: true })
  })

  it('starts a new week on Monday just after midnight', () => {
    const week = weekStamps(walks, koreaTime(28, 0, 0), koreaOffset)
    expect(week[0]).toEqual({ earned: false, today: true })
  })
})
