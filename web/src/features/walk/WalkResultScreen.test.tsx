// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Dog } from '../../domain/dog.ts'
import { koreaOffset, koreaTime } from '../../domain/motivation/walkFixture.ts'
import { pointAt } from '../../domain/walk/trackPointFixture.ts'
import type { TrackPoint } from '../../domain/walk/trackPoint.ts'
import type { Walk } from '../../domain/walk/walk.ts'
import { memoryRepositories } from './walkFakes.ts'
import { WalkResultScreen } from './WalkResultScreen.tsx'

vi.mock('../../ui/RouteMap.tsx', () => ({
  RouteMap: ({ route, position }: { route: TrackPoint[]; position?: TrackPoint | null }) => (
    <p>
      지도 점 {route.length}개{position === undefined && ' (읽기 전용)'}
    </p>
  ),
}))

afterEach(cleanup)

function walk(distanceMeters: number, date = 24, hour = 10): Walk {
  const startedAt = koreaTime(date, hour)
  return {
    id: String(startedAt),
    startedAt,
    durationMs: 754_000,
    distanceMeters,
    route: distanceMeters > 0 ? [pointAt(0, 0), pointAt(distanceMeters, 0)] : [],
    goalMetersAtFinish: 1_000,
  }
}

async function open(walks: Walk[], walkId = walks.at(-1)?.id ?? null, breed?: Dog['breed']) {
  const { repositories } = memoryRepositories({ dog: { name: '콩', breed, dailyGoalKm: 3 }, walks })
  const onDone = vi.fn()
  await act(async () => {
    render(
      <WalkResultScreen
        walkId={walkId}
        walks={repositories.walks}
        dog={repositories.dog}
        now={() => koreaTime(24, 11)}
        timezoneOffsetAt={koreaOffset}
        onDone={onDone}
      />,
    )
  })
  return { onDone }
}

const shows = (text: string | RegExp) => screen.queryByText(text) !== null
const stat = (label: string) => screen.getByText(label).nextElementSibling?.textContent
const progress = () => screen.getByRole('progressbar').getAttribute('aria-valuenow')

describe('walk result (WALK-8)', () => {
  it('shows the numbers, the route and the stamp earned short of the goal', async () => {
    const { onDone } = await open([walk(505)])
    expect(stat('거리 (km)')).toBe('0.50')
    expect(stat('시간')).toBe('12:34')
    expect(shows('2026년 12월 24일 (목)')).toBe(true)
    expect(shows('지도 점 2개 (읽기 전용)')).toBe(true)
    // The goal is the one in force when the walk finished, not the dog's current one.
    expect(shows('오늘 목표 0.50 / 1.00 km · 50%')).toBe(true)
    expect(progress()).toBe('50')
    expect(shows('목표 달성!')).toBe(false)
    expect(shows('오늘 도장을 받았어요!')).toBe(true)
    expect(shows('콩이랑 즐거운 산책이었어요!')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: '홈으로' }))
    expect(onDone).toHaveBeenCalledOnce()
  })

  it('celebrates the goal met by the whole day (MOTIVE-3)', async () => {
    await open([walk(700, 24, 8), walk(400)])
    expect(stat('거리 (km)')).toBe('0.40')
    expect(shows('오늘 목표 1.10 / 1.00 km · 110%')).toBe(true)
    expect(progress()).toBe('100')
    expect(shows('목표 달성!')).toBe(true)
    expect(shows('콩이랑 오늘 목표를 다 걸었어요. 정말 멋져요!')).toBe(true)
  })

  it('is kind about a walk too short to count, with no stamp (WALK-9)', async () => {
    await open([walk(120)])
    expect(shows('짧게 바람 쐬고 왔네요. 콩이랑 나간 것만으로도 좋아요!')).toBe(true)
    expect(shows(/도장을 받았어요/)).toBe(false)
    expect(shows('도장은 하루에 모두 합쳐 0.30 km를 걸으면 받아요.')).toBe(true)
  })

  it('has no route to draw for a walk that never moved', async () => {
    await open([walk(0)])
    expect(shows('이번 산책은 지도에 그릴 길이 없어요.')).toBe(true)
    expect(shows(/지도 점/)).toBe(false)
  })

  it('keeps the stamp the day has when short walks add up to it (MOTIVE-2)', async () => {
    await open([walk(200, 24, 8), walk(150)])
    expect(shows(/짧게 바람 쐬고 왔네요/)).toBe(true)
    expect(shows('오늘 도장을 받았어요!')).toBe(true)
  })

  it('does not call an earlier day today (MOTIVE-7)', async () => {
    await open([walk(1_200, 23)])
    expect(shows('콩이랑 이날 목표를 다 걸었어요. 정말 멋져요!')).toBe(true)
    expect(shows('이날 도장을 받았어요!')).toBe(true)
    expect(shows(/오늘/)).toBe(false)
  })

  it("shows the walk's paw steps and celebrates 만보 of the whole day (MOTIVE-10)", async () => {
    await open([walk(600, 24, 8), walk(400)])
    expect(stat('이번 산책 멍보')).toBe('약 4,000')
    expect(screen.getAllByText(/만보/).map((line) => line.textContent)).toEqual([
      '콩이랑 오늘 만보를 채웠어요. 대단한 발걸음이에요!',
    ])
  })

  it.each([
    { meters: 1_000, lines: 1 },
    { meters: 999, lines: 0 },
  ])("judges 만보 by today's $meters m on an earlier walk's result", async ({ meters, lines }) => {
    const earlier = walk(300, 23)
    await open([earlier, walk(meters)], earlier.id)
    expect(stat('이번 산책 멍보')).toBe('약 3,000')
    expect(screen.queryAllByText(/만보/)).toHaveLength(lines)
  })

  it.each([
    { meters: 100, breed: undefined, owner: '153', dog: '1,000', ratio: '6.5' },
    { meters: 1_000, breed: '비글', owner: '1,538', dog: '6,250', ratio: '4.1' },
  ])("sets the owner's steps beside the dog's over $meters m", async ({ meters, breed, owner, dog, ratio }) => {
    await open([walk(meters)], undefined, breed)
    expect(shows(`보호자 약 ${owner}보 · 콩 약 ${dog} 멍보`)).toBe(true)
    expect(shows(`콩이 보호자보다 약 ${ratio}배 더 많이 디뎠어요!`)).toBe(true)
  })

  it('compares nothing on a walk shorter than 100 m', async () => {
    await open([walk(99)])
    expect(stat('이번 산책 멍보')).toBe('약 990')
    expect(shows(/보호자/)).toBe(false)
  })

  it.each([
    { why: 'the day is just short of it', walks: [walk(600, 24, 8), walk(399)], breed: undefined },
    { why: 'a larger dog takes fewer steps', walks: [walk(1_000)], breed: '비글' },
    { why: 'only an earlier day reached it', walks: [walk(1_200, 23)], breed: undefined },
  ])('says nothing about 만보 when $why', async ({ walks, breed }) => {
    await open(walks, walks.at(-1)?.id, breed)
    expect(shows(/만보/)).toBe(false)
  })

  it('says so when the walk is not there', async () => {
    await open([walk(500)], 'gone')
    expect(shows('산책 기록을 찾지 못했어요.')).toBe(true)
    expect(screen.getByRole('button', { name: '홈으로' })).toBeDefined()
  })
})
