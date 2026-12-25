// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DIARY_LINES } from '../domain/motivation/diaryLines.ts'
import type { TrackPoint } from '../domain/walk/trackPoint.ts'
import { pointAt } from '../domain/walk/trackPointFixture.ts'
import type { Walk } from '../domain/walk/walk.ts'
import { memoryRepositories } from '../features/walk/walkFakes.ts'
import { AppShell } from './AppShell.tsx'
import { RepositoriesContext } from './composition.ts'
import { ROUTE_PATHS, walkDetailPath } from './routePaths.ts'

vi.mock('../ui/RouteMap.tsx', () => ({
  RouteMap: ({ route }: { route: TrackPoint[] }) => <p>지도 점 {route.length}개</p>,
}))

afterEach(cleanup)

const saved: Walk = {
  id: '1000',
  startedAt: 1_000,
  durationMs: 600_000,
  distanceMeters: 800,
  route: [pointAt(0, 0), pointAt(400, 0), pointAt(800, 0)],
  goalMetersAtFinish: 2_000,
}

async function openApp(path: string) {
  const { repositories } = memoryRepositories({ walks: [saved], dog: { name: '뭉치', dailyGoalKm: 2 } })
  await act(async () => {
    render(
      <RepositoriesContext value={repositories}>
        <MemoryRouter initialEntries={[path]}>
          <AppShell />
        </MemoryRouter>
      </RepositoriesContext>,
    )
  })
}

const follow = (name: string | RegExp) =>
  act(async () => void fireEvent.click(screen.getByRole('link', { name })))
const historyTab = () => screen.getByRole('link', { name: '기록' })

const diaryLines = () =>
  DIARY_LINES.firstEver.filter((line) => screen.queryByText(line) !== null)

describe('opening a walk from History (WALK-10)', () => {
  it('shows its route on the map, stays under the History tab and goes back', async () => {
    await openApp(ROUTE_PATHS.history)
    const rowLines = diaryLines()
    expect(rowLines).toHaveLength(1)
    await follow(/0\.80 km/)
    expect(screen.getByRole('heading', { name: '지난 산책' })).toBeDefined()
    expect(screen.getByText('지도 점 3개')).toBeDefined()
    expect(screen.getByText('10:00')).toBeDefined()
    expect(screen.getByRole('heading', { name: '뭉치의 일기' })).toBeDefined()
    expect(diaryLines()).toEqual(rowLines)
    expect(historyTab().getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: '홈' }).getAttribute('aria-current')).toBeNull()

    await follow('기록 목록으로')
    expect(screen.getByRole('heading', { name: '뭉치의 산책 일기' })).toBeDefined()
  })

  it('says so when the walk is not there', async () => {
    await openApp(walkDetailPath('gone'))
    expect(screen.getByText('산책 기록을 찾지 못했어요.')).toBeDefined()
  })
})
