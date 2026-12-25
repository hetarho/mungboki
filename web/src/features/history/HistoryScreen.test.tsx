// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { DogRepository } from '../../domain/dog.ts'
import { diaryLine } from '../../domain/motivation/diary.ts'
import { DIARY_LINES } from '../../domain/motivation/diaryLines.ts'
import { koreaOffset, koreaTime } from '../../domain/motivation/walkFixture.ts'
import type { Walk, WalkList, WalkRepository } from '../../domain/walk/walk.ts'
import { HistoryScreen } from './HistoryScreen.tsx'

afterEach(cleanup)

const dog: DogRepository = {
  load: async () => ({ ok: true, value: { name: '뭉치', dailyGoalKm: 2 } }),
  save: async () => ({ ok: true, value: undefined }),
}

function walk(date: number, distanceMeters: number, durationMs: number): Walk {
  const startedAt = koreaTime(date)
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
          timezoneOffsetAt={koreaOffset}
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
  it('lists walks newest first with date, diary line, distance and duration', async () => {
    // `WalkRepository.list` gives them newest first.
    const first = walk(22, 80, 3_725_000)
    const farthest = walk(24, 1_234, 754_000)
    const walks = [farthest, first]
    const record = { walks, complete: true }
    await open(saved({ walks }))
    expect(screen.getByRole('heading', { name: '뭉치의 산책 일기' })).toBeDefined()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      `2026년 12월 24일 (목)${diaryLine(farthest, record, koreaOffset)}1.23 km12:34`,
      `2026년 12월 22일 (화)${diaryLine(first, record, koreaOffset)}0.08 km1:02:05`,
    ])
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/walk-24',
      '/walk-22',
    ])
  })

  it('invites the first walk when there is none', async () => {
    const { onStartWalk } = await open(saved({}))
    expect(screen.getByText('뭉치랑 첫 산책, 가볍게 시작해 볼까요?')).toBeDefined()
    expect(screen.queryByRole('list')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: '산책하러 가기' }))
    expect(onStartWalk).toHaveBeenCalledOnce()
  })

  it('does not call a history empty when its records cannot be read', async () => {
    await open(saved({ unreadable: [{ id: '1', error: 'invalid' }] }))
    expect(screen.getByText('읽지 못한 기록이 1개 있어요.')).toBeDefined()
    expect(screen.queryByText(/첫 산책/)).toBeNull()
  })

  it('claims no first or farthest walk beside a record it cannot read (MOTIVE-11)', async () => {
    const walks = [walk(24, 1_234, 754_000), walk(22, 800, 754_000)]
    await open(saved({ walks, unreadable: [{ id: '1', error: 'invalid' }] }))
    const rows = screen.getAllByRole('listitem').map((item) => item.textContent ?? '')
    expect(rows.map((row) => DIARY_LINES.afternoon.some((line) => row.includes(line)))).toEqual([
      true,
      true,
    ])
  })

  it('says so when storage cannot be read', async () => {
    await open({ ok: false, error: 'unavailable' })
    expect(screen.getByText(/산책 기록을 불러오지 못했어요/)).toBeDefined()
  })
})
