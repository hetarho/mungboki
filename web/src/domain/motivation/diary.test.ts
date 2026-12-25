import { describe, expect, it } from 'vitest'
import { diaryLine, diaryRecordOf, diarySituation, type DiaryWalk } from './diary.ts'
import { DIARY_LINES } from './diaryLines.ts'
import type { CountedWalk } from './progress.ts'
import { koreaOffset, koreaTime, walkOn } from './walkFixture.ts'

const MINUTE = 60_000

/** An afternoon walk on the 24th that no special situation applies to. */
function walk(changes: Partial<DiaryWalk> & { hour?: number; minute?: number } = {}): DiaryWalk {
  const { hour = 14, minute = 0, ...rest } = changes
  return {
    id: 'walk',
    startedAt: koreaTime(24, hour, minute),
    durationMs: 15 * MINUTE,
    distanceMeters: 1_000,
    goalMetersAtFinish: 2_000,
    ...rest,
  }
}

/** A longer walk on an earlier day, so that the walk is neither the first nor the farthest. */
const before = walkOn(20, 5_000)
const complete = (...walks: CountedWalk[]) => ({ walks, complete: true })
const situation = (changes: Parameters<typeof walk>[0], earlier = [before]) =>
  diarySituation(walk(changes), complete(...earlier), koreaOffset)

describe('diary situation (MOTIVE-11)', () => {
  it('firstEver: comes before every other rule', () => {
    expect(situation({ distanceMeters: 3_000, hour: 5 }, [])).toBe('firstEver')
    expect(situation({ distanceMeters: 100 }, [])).toBe('firstEver')
  })

  it('farthest: only beyond the best walk so far, and before the goal', () => {
    expect(situation({ distanceMeters: 1_001 }, [walkOn(20, 1_000)])).toBe('farthest')
    expect(situation({ distanceMeters: 1_000 }, [walkOn(20, 1_000)])).toBe('afternoon')
    expect(situation({ distanceMeters: 3_000 }, [])).toBe('firstEver')
  })

  it('goalMet: for the one walk that reaches the goal of the day', () => {
    expect(situation({ distanceMeters: 2_000 })).toBe('goalMet')
    expect(situation({ distanceMeters: 1_999 })).toBe('afternoon')
    expect(situation({ distanceMeters: 500 }, [before, walkOn(24, 1_500, 8)])).toBe('goalMet')
    expect(situation({ distanceMeters: 2_000 }, [before, walkOn(24, 2_000, 8)])).toBe('again')
    expect(situation({ distanceMeters: 2_000 }, [walkOn(20, 1_900)])).toBe('farthest')
  })

  it('again: from the second walk of the day, unless it completes the goal', () => {
    expect(situation({}, [before, walkOn(24, 300, 8)])).toBe('again')
    expect(situation({}, [before, walkOn(24, 0, 8)])).toBe('again')
    expect(situation({}, [before, walkOn(23, 300, 8)])).toBe('afternoon')
    expect(situation({}, [before, walkOn(24, 1_000, 8)])).toBe('goalMet')
  })

  it('short: under the minimum counted distance, unless it is another walk of the day', () => {
    expect(situation({ distanceMeters: 299, hour: 5 })).toBe('short')
    expect(situation({ distanceMeters: 300 })).toBe('afternoon')
    expect(situation({ distanceMeters: 299 }, [before, walkOn(24, 300, 8)])).toBe('again')
  })

  it('dawn: started before 07:00, unless it was short', () => {
    expect(situation({ hour: 0 })).toBe('dawn')
    expect(situation({ hour: 6, minute: 59, durationMs: 60 * MINUTE })).toBe('dawn')
    expect(situation({ hour: 7 })).toBe('morning')
    expect(situation({ hour: 6, distanceMeters: 100 })).toBe('short')
  })

  it('night: started at 21:00 or later, unless it was short', () => {
    expect(situation({ hour: 21, durationMs: 60 * MINUTE })).toBe('night')
    expect(situation({ hour: 20, minute: 59 })).toBe('evening')
    expect(situation({ hour: 21, distanceMeters: 100 })).toBe('short')
  })

  it('long: 45 minutes or more, unless it was at night', () => {
    expect(situation({ durationMs: 45 * MINUTE })).toBe('long')
    expect(situation({ durationMs: 45 * MINUTE - 1, distanceMeters: 1_900 })).toBe('afternoon')
    expect(situation({ durationMs: 45 * MINUTE, hour: 22 })).toBe('night')
  })

  it('unhurried: 20 minutes or more, slower than 25 minutes per km, unless it was long', () => {
    expect(situation({ durationMs: 26 * MINUTE })).toBe('unhurried')
    expect(situation({ durationMs: 25 * MINUTE })).toBe('afternoon')
    expect(situation({ durationMs: 20 * MINUTE, distanceMeters: 500 })).toBe('unhurried')
    expect(situation({ durationMs: 20 * MINUTE - 1, distanceMeters: 500 })).toBe('afternoon')
    expect(situation({ durationMs: 50 * MINUTE })).toBe('long')
  })

  it('otherwise follows the time of day, unless it was unhurried', () => {
    expect([7, 11, 12, 17, 18, 20].map((hour) => situation({ hour }))).toEqual([
      'morning',
      'morning',
      'afternoon',
      'afternoon',
      'evening',
      'evening',
    ])
    expect([8, 14, 19].map((hour) => situation({ hour, durationMs: 30 * MINUTE }))).toEqual([
      'unhurried',
      'unhurried',
      'unhurried',
    ])
  })

  it('leaves out the walk itself and the walks after it', () => {
    const self = walk()
    const record = [walkOn(25, 9_000), walkOn(24, 9_000, 20), self]
    expect(diarySituation(self, complete(...record), koreaOffset)).toBe('firstEver')
    expect(diarySituation(self, complete(...record, before), koreaOffset)).toBe('afternoon')
  })

  it('takes days and hours from the offset (MOTIVE-7)', () => {
    // 08:00 on the 24th in Korea is 23:00 on the 23rd in UTC.
    const early = walk({ hour: 8 })
    const lateBefore = complete(before, walkOn(23, 300, 20))
    expect(diarySituation(early, lateBefore, koreaOffset)).toBe('morning')
    expect(diarySituation(early, lateBefore, () => 0)).toBe('again')
    expect(diarySituation(early, complete(before), () => 0)).toBe('night')
  })
})

describe('diary of a record with gaps (MOTIVE-11)', () => {
  const withGaps = (changes: Parameters<typeof walk>[0], ...walks: CountedWalk[]) =>
    diarySituation(walk(changes), { walks, complete: false }, koreaOffset)

  it('claims no first or farthest walk', () => {
    expect(withGaps({})).toBe('afternoon')
    expect(withGaps({ distanceMeters: 1_900 }, walkOn(20, 1_000))).toBe('afternoon')
  })

  it('applies the other rules as usual', () => {
    expect(withGaps({ distanceMeters: 2_000 }, walkOn(20, 1_000))).toBe('goalMet')
    expect(withGaps({ distanceMeters: 1_500 }, walkOn(24, 300, 8))).toBe('again')
    expect(withGaps({ distanceMeters: 100 })).toBe('short')
  })

  it('uses only the rules that need the walk alone when the list cannot be read', () => {
    const alone = (changes: Parameters<typeof walk>[0]) =>
      diarySituation(walk(changes), null, koreaOffset)
    expect(alone({ distanceMeters: 2_000 })).toBe('afternoon')
    expect(alone({ distanceMeters: 100 })).toBe('short')
    expect(alone({ hour: 21 })).toBe('night')
  })

  it('is told from the list by its unreadable walks', () => {
    const unreadable = [{ id: '1', error: 'invalid' as const }]
    expect(diaryRecordOf({ ok: true, value: { walks: [], unreadable: [] } })?.complete).toBe(true)
    expect(diaryRecordOf({ ok: true, value: { walks: [], unreadable } })?.complete).toBe(false)
    expect(diaryRecordOf({ ok: false, error: 'invalid' })).toBeNull()
  })
})

describe('diary line (MOTIVE-11)', () => {
  const lineOf = (id: string) => diaryLine(walk({ id }), complete(before), koreaOffset)

  it('gives a walk the same line every time', () => {
    expect(DIARY_LINES.afternoon).toContain(lineOf('1000'))
    expect(lineOf('1000')).toBe(lineOf('1000'))
  })

  it('gives every variant to some walk', () => {
    const ids = Array.from({ length: 20 }, (_, index) => String(koreaTime(24) + index))
    expect(new Set(ids.map(lineOf))).toEqual(new Set(DIARY_LINES.afternoon))
  })
})

describe('diary texts (MOTIVE-1, DESIGN-4)', () => {
  const unkind =
    /안 |못|잊|놓치|놓쳤|빠뜨|빼먹|끊|깨지|실패|게으|해야|하세요|해라|어제|며칠|오랜만|드디어|이제야|겨우|고작|부족|아쉽|아쉬|보다|덜 |심심|서운|외로|바람|햇살|조용|[?!]{2}/

  it.each(Object.entries(DIARY_LINES))('%s has several glad lines', (_situation, lines) => {
    expect(new Set(lines).size).toBeGreaterThanOrEqual(2)
    for (const line of lines) {
      expect(line).not.toMatch(unkind)
      expect(line).toMatch(/요\.$/)
    }
  })
})
