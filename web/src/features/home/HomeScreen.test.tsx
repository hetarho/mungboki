// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Dog, DogRepository } from '../../domain/dog.ts'
import { koreaOffset, koreaTime } from '../../domain/motivation/walkFixture.ts'
import { MOTIVE_CONFIG } from '../../domain/motivation/motivationConfig.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'
import { HomeScreen } from './HomeScreen.tsx'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** A walk on a day of December 2026; the 21st is a Monday. */
function walk(date: number, distanceMeters: number, hour = 12): Walk {
  const startedAt = koreaTime(date, hour)
  return {
    id: String(startedAt),
    startedAt,
    durationMs: 600_000,
    distanceMeters,
    route: [],
    goalMetersAtFinish: 2_000,
  }
}

const mungchi: Dog = { name: '뭉치', dailyGoalKm: 2 }

/** Opens Home, on Thursday the 24th at 15:00 unless `now` says otherwise. */
async function open(
  list: Awaited<ReturnType<WalkRepository['list']>> | Walk[],
  dog: Dog = mungchi,
  now = () => koreaTime(24, 15),
) {
  const result = Array.isArray(list)
    ? { ok: true as const, value: { walks: list, unreadable: [] } }
    : list
  const walks: WalkRepository = {
    list: async () => result,
    find: async () => ({ ok: true, value: null }),
    save: async () => ({ ok: true, value: undefined }),
  }
  const dogs: DogRepository = {
    load: async () => ({ ok: true, value: dog }),
    save: async () => ({ ok: true, value: undefined }),
  }
  await act(async () => {
    render(
      <HomeScreen
        walks={walks}
        dog={dogs}
        now={now}
        timezoneOffsetAt={koreaOffset}
        onStartWalk={() => {}}
      />,
    )
  })
}

const greeting = () => screen.getByRole('heading', { level: 1 }).textContent
const card = (title: string) => {
  const section = screen.getByRole('heading', { name: title }).closest('section')
  if (!section) throw new Error(`no card titled ${title}`)
  return section
}
const stamps = () =>
  within(card('이번 주 도장'))
    .getAllByRole('listitem')
    .map((day) => ({
      day: day.textContent,
      earned: within(day).queryByRole('img', { name: '도장' }) !== null,
      today: day.getAttribute('aria-current') === 'date',
    }))

describe('home', () => {
  it('shows today, the week, the streak and the best walk (MOTIVE-3 to 6, 8)', async () => {
    await open([
      walk(24, 800, 9),
      walk(24, 200, 13),
      walk(23, 400),
      walk(22, 500),
      // Last week: a longer run of five days and the best single walk.
      ...[14, 15, 16, 17].map((date) => walk(date, 600)),
      walk(18, 3_200),
    ])

    expect(greeting()).toBe('뭉치랑 걸어서 오늘 도장을 받았어요. 좋은 하루예요!')
    expect(within(card('뭉치')).getByText('오늘 목표 1.00 / 2.00 km · 50%')).toBeDefined()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50')
    expect(screen.queryByText('목표 달성!')).toBeNull()
    expect(card('이번 주 거리').textContent).toBe('이번 주 거리1.90 km최고 산책 3.20 km')
    expect(card('연속 산책').textContent).toBe('연속 산책3일최고 5일')
    expect(stamps()).toEqual(
      ['월', '화', '수', '목', '금', '토', '일'].map((day) => ({
        day,
        earned: ['화', '수', '목'].includes(day),
        today: day === '목',
      })),
    )
  })

  it('celebrates a met goal (MOTIVE-3)', async () => {
    await open([walk(24, 2_100)])
    expect(greeting()).toBe('뭉치랑 오늘 목표를 다 걸었어요. 정말 멋져요!')
    expect(screen.getByText('목표 달성!')).toBeDefined()
  })

  it('shows a broken streak as a fresh start with the best kept (MOTIVE-4)', async () => {
    await open([walk(15, 500), walk(14, 500)])
    expect(card('연속 산책').textContent).toBe('연속 산책새로 시작최고 2일')
    expect(card('이번 주 거리').textContent).toBe('이번 주 거리첫 산책을 기다려요최고 산책 0.50 km')
  })

  it('invites a first-day owner instead of showing zeros', async () => {
    await open([])

    expect(greeting()).toBe('뭉치랑 첫 산책, 가볍게 시작해 볼까요?')
    expect(screen.getByText('0.30 km만 걸어도 첫 도장을 받아요.')).toBeDefined()
    expect(card('이번 주 거리').textContent).toBe('이번 주 거리첫 산책을 기다려요')
    expect(card('연속 산책').textContent).toBe('연속 산책첫 도장을 기다려요')
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(document.body.textContent).not.toMatch(/0\.00|0%|(?<!\d)0일/)
    expect(stamps().filter((day) => day.today)).toHaveLength(1)
  })

  it("shows the dog's letter about last week below the stamps (MOTIVE-13)", async () => {
    await open([walk(24, 800), walk(19, 3_200), walk(16, 1_500, 8), walk(16, 1_500, 19), walk(10, 900)])

    const letter = card('뭉치의 지난주 편지')
    expect(within(letter).getAllByRole('paragraph').map((line) => line.textContent)).toEqual([
      '지난주에 우리 3번 나가서 6.20 km를 걸었어요. 도장은 2개 받았고, 제일 멀리 간 날은 토요일이에요.',
      '그 전 주보다 더 많이 걸었어요. 점점 더 신나요!',
    ])
    expect(card('이번 주 도장').nextElementSibling).toBe(letter)
  })

  it('shows no letter without a walk last week (MOTIVE-13)', async () => {
    await open([walk(24, 800), walk(10, 900)])
    expect(screen.queryByRole('heading', { name: /편지/ })).toBeNull()
  })

  describe('left open over the end of the week (MOTIVE-13)', () => {
    const letterText = () => card('뭉치의 지난주 편지').textContent
    const saturday = walk(19, 3_200)
    const twoThisWeek = [walk(22, 400), walk(23, 700)]

    async function openOnSundayNight() {
      vi.useFakeTimers()
      let time = koreaTime(27, 23, 59)
      await open([...twoThisWeek, saturday], mungchi, () => time)
      expect(letterText()).toContain('한 번 나가서 3.20 km')
      return (at: number) => {
        time = at
      }
    }

    it('brings the new letter once Monday starts', async () => {
      const setTime = await openOnSundayNight()
      setTime(koreaTime(28, 0, 0))
      await act(() => vi.advanceTimersByTimeAsync(MOTIVE_CONFIG.dateCheckEveryMs))
      expect(letterText()).toContain('2번 나가서 1.10 km')
      expect(stamps().map((day) => day.today).indexOf(true)).toBe(0)
    })

    it('brings the new letter as soon as the page is shown again', async () => {
      const setTime = await openOnSundayNight()
      setTime(koreaTime(29, 8))
      await act(async () => void document.dispatchEvent(new Event('visibilitychange')))
      expect(letterText()).toContain('2번 나가서 1.10 km')
    })
  })

  it('does not call it the first day when saved walks cannot be read', async () => {
    await open({ ok: true, value: { walks: [], unreadable: [{ id: '1', error: 'invalid' }] } })
    expect(screen.queryByText(/첫 도장을 받아요/)).toBeNull()
    expect(screen.getByRole('progressbar')).toBeDefined()
  })

  it("shows the dog's photo when one is set", async () => {
    await open([], { ...mungchi, photoDataUrl: 'data:image/jpeg;base64,AA==' })
    expect(screen.getByRole('img', { name: '뭉치 사진' }).getAttribute('src')).toBe(
      'data:image/jpeg;base64,AA==',
    )
  })

  it('still offers a walk when the records cannot be read', async () => {
    await open({ ok: false, error: 'unavailable' })
    expect(screen.getByText(/산책 기록을 불러오지 못했어요/)).toBeDefined()
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByRole('button', { name: '산책 시작하기' })).toBeDefined()
  })
})
