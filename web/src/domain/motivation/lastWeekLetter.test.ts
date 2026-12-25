import { describe, expect, it } from 'vitest'
import { lastWeekLetter } from './lastWeekLetter.ts'
import { LETTER_CLOSINGS, letterBody } from './letterTexts.ts'
import { koreaOffset, koreaTime, walkOn } from './walkFixture.ts'

/** Thursday the 24th; last week runs from Monday the 14th to Sunday the 20th. */
const now = koreaTime(24)
const letterOf = (walks: ReturnType<typeof walkOn>[], at = now) =>
  lastWeekLetter(walks, at, koreaOffset)
const wholeWeek = [14, 15, 16, 17, 18, 19, 20]

describe('letter about last week (MOTIVE-13)', () => {
  it('sums up the walks of last week', () => {
    const walks = [walkOn(19, 3_200), walkOn(16, 1_700, 8), walkOn(16, 1_600, 19), walkOn(15, 200)]
    expect(letterOf(walks)).toEqual({
      walkCount: 4,
      distanceMeters: 6_700,
      stampCount: 2,
      // Saturday has the longest single walk, although Wednesday adds up to more.
      longestWeekday: 5,
      closing: 'invite',
    })
  })

  it('takes the week from Monday 0:00 to Sunday midnight by local date', () => {
    const inside = [
      { startedAt: koreaTime(14, 0, 0), distanceMeters: 400 },
      { startedAt: koreaTime(20, 23, 59), distanceMeters: 500 },
    ]
    const outside = [
      { startedAt: koreaTime(13, 23, 59), distanceMeters: 9_000 },
      { startedAt: koreaTime(21, 0, 0), distanceMeters: 9_000 },
    ]
    expect(letterOf([...inside, ...outside])).toMatchObject({
      walkCount: 2,
      distanceMeters: 900,
      longestWeekday: 6,
    })
  })

  it('stays the same from Monday to Sunday', () => {
    const walks = [walkOn(16), walkOn(21), walkOn(27)]
    const onMonday = letterOf(walks, koreaTime(21, 0, 0))
    expect(onMonday).toMatchObject({ walkCount: 1 })
    expect(letterOf(walks, koreaTime(27, 23, 59))).toEqual(onMonday)
  })

  it('is not written without a walk last week', () => {
    expect(letterOf([])).toBeNull()
    expect(letterOf([walkOn(13), walkOn(21)])).toBeNull()
  })
})

describe('closing line of the letter (MOTIVE-13)', () => {
  it('celebrates seven stamps first, even over more distance', () => {
    const everyDay = wholeWeek.map((date) => walkOn(date))
    expect(letterOf([...everyDay, walkOn(10, 400)])?.closing).toBe('everyDay')
  })

  it('does not take seven walked days for seven stamps', () => {
    const walks = wholeWeek.map((date) => walkOn(date, date === 17 ? 299 : 500))
    expect(letterOf(walks)?.closing).toBe('invite')
  })

  it('is glad about more distance than the week before', () => {
    expect(letterOf([walkOn(16, 1_000), walkOn(10, 900)])?.closing).toBe('more')
  })

  it('invites when the week before has no walk', () => {
    expect(letterOf([walkOn(16, 1_000), walkOn(6, 900)])?.closing).toBe('invite')
  })

  it('invites, without comparing, after the same or less distance', () => {
    expect(letterOf([walkOn(16, 900), walkOn(10, 900)])?.closing).toBe('invite')
    expect(letterOf([walkOn(16, 800), walkOn(10, 900)])?.closing).toBe('invite')
  })
})

describe('letter texts (MOTIVE-1, DESIGN-4)', () => {
  const facts = { walkCount: 4, distanceMeters: 6_200, stampCount: 3, longestWeekday: 5 }
  const body = letterBody(facts, '6.20')
  const single = letterBody({ ...facts, walkCount: 1, stampCount: 1 }, '6.20')
  const withoutStamp = letterBody({ ...facts, stampCount: 0 }, '6.20')

  it('tells the facts of the week', () => {
    expect(body).toBe(
      '지난주에 우리 4번 나가서 6.20 km를 걸었어요. 도장은 3개 받았고, 제일 멀리 간 날은 토요일이에요.',
    )
    expect(single).toContain('우리 한 번 나가서')
  })

  it('states a zero stamp count together with gladness about the walks', () => {
    expect(withoutStamp).toContain('도장은 0개여도 같이 걸어서 정말 좋았고, 제일 멀리')
  })

  it.each([body, single, withoutStamp, ...Object.values(LETTER_CLOSINGS)])(
    'never mentions a missed day or walking less: %s',
    (text) => {
      expect(text).not.toMatch(
        /안 |않|못|없|빠[지진졌]|빼먹|거르|걸렀|쉬었|쉰|덜|적게|줄었|줄어|짧|아쉽|아쉬|놓치|끊|잊|실패|겨우/,
      )
      expect(text).toMatch(/요[.!]$/)
    },
  )
})
