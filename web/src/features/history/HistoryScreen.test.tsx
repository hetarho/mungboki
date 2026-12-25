// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { DogRepository } from '../../domain/dog.ts'
import type { TrackPoint } from '../../domain/walk/trackPoint.ts'
import { pointAt } from '../../domain/walk/trackPointFixture.ts'
import type { Walk, WalkList, WalkRepository } from '../../domain/walk/walk.ts'
import { HistoryScreen } from './HistoryScreen.tsx'

vi.mock('../../ui/RouteMap.tsx', () => ({
  RouteMap: ({ route, otherRoutes = [] }: { route: TrackPoint[]; otherRoutes?: TrackPoint[][] }) => (
    <p>지도 점 {[route, ...otherRoutes].map((line) => line.length).join('+')}개</p>
  ),
}))

afterEach(cleanup)

const dog: DogRepository = {
  load: async () => ({ ok: true, value: { name: '뭉치', dailyGoalKm: 2 } }),
  save: async () => ({ ok: true, value: undefined }),
}

function walk(date: number, distanceMeters: number, durationMs: number): Walk {
  const startedAt = new Date(2026, 11, date, 10).getTime()
  return {
    id: String(date),
    startedAt,
    durationMs,
    distanceMeters,
    route: [],
    goalMetersAtFinish: 2_000,
  }
}

async function open(result: Awaited<ReturnType<WalkRepository['list']>>) {
  const walks: WalkRepository = {
    list: async () => result,
    find: async () => ({ ok: true, value: null }),
    save: async () => ({ ok: true, value: undefined }),
  }
  const onStartWalk = vi.fn()
  await act(async () => {
    render(
      <MemoryRouter>
        <HistoryScreen
          walks={walks}
          dog={dog}
          walkHref={(id) => `/walk-${id}`}
          onStartWalk={onStartWalk}
        />
      </MemoryRouter>,
    )
  })
  return { onStartWalk }
}

function saved(list: Partial<WalkList>) {
  return { ok: true as const, value: { walks: [], unreadable: [], ...list } }
}

describe('history (WALK-10)', () => {
  it('lists walks newest first with date, distance and duration', async () => {
    // `WalkRepository.list` gives them newest first.
    await open(saved({ walks: [walk(24, 1_234, 754_000), walk(22, 80, 3_725_000)] }))
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '2026년 12월 24일 (목)1.23 km12:34',
      '2026년 12월 22일 (화)0.08 km1:02:05',
    ])
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/walk-24',
      '/walk-22',
    ])
  })

  it('opens with every saved route on one map and the territory size (WALK-14)', async () => {
    const street = [0, 50, 100].map((north) => pointAt(north, 0))
    const farAway = [pointAt(5_000, 0), pointAt(6_000, 0)]
    await open(
      saved({
        walks: [
          { ...walk(24, 100, 60_000), route: street },
          walk(23, 0, 60_000),
          { ...walk(22, 1_000, 60_000), route: farAway },
        ],
      }),
    )
    const title = screen.getByRole('heading', { name: '뭉치의 영역' })
    expect(screen.getByText('지도 점 3+2개')).toBeDefined()
    expect(screen.getByText(/^지금까지 약 \d+ m의 길을 밟아 봤어요\.$/)).toBeDefined()
    expect(
      title.compareDocumentPosition(screen.getByRole('list')) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('has no territory card before the first route', async () => {
    await open(saved({ walks: [walk(24, 0, 60_000)] }))
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.queryByText(/영역/)).toBeNull()
    expect(screen.queryByText(/지도 점/)).toBeNull()
  })

  it('invites the first walk when there is none', async () => {
    const { onStartWalk } = await open(saved({}))
    expect(screen.getByText('뭉치랑 첫 산책, 가볍게 시작해 볼까요?')).toBeDefined()
    expect(screen.getByRole('img', { name: '산책하는 강아지 그림' })).toBeDefined()
    expect(screen.queryByRole('heading', { name: '뭉치의 영역' })).toBeNull()
    expect(screen.queryByRole('list')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: '산책하러 가기' }))
    expect(onStartWalk).toHaveBeenCalledOnce()
  })

  it('does not call a history empty when its records cannot be read', async () => {
    await open(saved({ unreadable: [{ id: '1', error: 'invalid' }] }))
    expect(screen.getByText('읽지 못한 기록이 1개 있어요.')).toBeDefined()
    expect(screen.queryByText(/첫 산책/)).toBeNull()
  })

  it('says so when storage cannot be read', async () => {
    await open({ ok: false, error: 'unavailable' })
    expect(screen.getByText(/산책 기록을 불러오지 못했어요/)).toBeDefined()
  })
})
