// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { koreaOffset, koreaTime } from '../../domain/motivation/walkFixture.ts'
import { pointAt } from '../../domain/walk/trackPointFixture.ts'
import type { TrackPoint } from '../../domain/walk/trackPoint.ts'
import type { Walk, WalkList } from '../../domain/walk/walk.ts'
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

async function open(
  walks: Walk[],
  walkId = walks.at(-1)?.id ?? null,
  unreadable: WalkList['unreadable'] = [],
) {
  const dog = { name: '콩', dailyGoalKm: 3 }
  const { repositories } = memoryRepositories({ dog, walks, unreadable })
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

  it('words the first walk as the start of the territory (WALK-14)', async () => {
    await open([walk(505)])
    expect(shows('콩의 영역이 생겼어요. 약 50 m부터 시작해요.')).toBe(true)
  })

  it('says how much a later walk widened the territory', async () => {
    const elsewhere = { ...walk(505), route: [pointAt(5_000, 0), pointAt(6_000, 0)] }
    await open([walk(505, 23), elsewhere])
    expect(shows('오늘 콩의 영역이 약 50 m 넓어졌어요.')).toBe(true)
    expect(shows(/영역이 생겼어요/)).toBe(false)
  })

  it('keeps to metres for a kilometre or more of new territory', async () => {
    const far = Array.from({ length: 31 }, (_, step) => pointAt(5_000 + step * 50, 0))
    const long = { ...walk(1_500), route: far }
    await open([long])
    expect(shows(/^콩의 영역이 생겼어요\. 약 15\d0 m부터 시작해요\.$/)).toBe(true)
    cleanup()
    await open([walk(505, 23), long])
    expect(shows(/^오늘 콩의 영역이 약 15\d0 m 넓어졌어요\.$/)).toBe(true)
  })

  it('says nothing about less than 50 m of new territory', async () => {
    await open([walk(505, 23), walk(505)])
    expect(shows(/영역/)).toBe(false)
    cleanup()
    const oneNewCell = { ...walk(505), route: [pointAt(0, 0), pointAt(5_000, 0)] }
    await open([walk(505, 23), oneNewCell])
    expect(shows(/영역/)).toBe(false)
  })

  it('claims no new territory while an earlier walk cannot be read', async () => {
    const broken: WalkList['unreadable'] = [{ id: 'broken', error: 'invalid' }]
    await open([walk(505)], undefined, broken)
    expect(stat('거리 (km)')).toBe('0.50')
    expect(shows(/영역/)).toBe(false)
    cleanup()
    const elsewhere = { ...walk(505), route: [pointAt(5_000, 0), pointAt(6_000, 0)] }
    await open([walk(505, 23), elsewhere], undefined, broken)
    expect(shows(/영역/)).toBe(false)
  })

  it("shows the dog's steps with the owner's steps and the saved ratio (WALK-16)", async () => {
    // The dog of this screen has no weight now; the walk keeps the ratio it was finished with.
    await open([{ ...walk(700), ownerSteps: 1_000, stepRatio: 3.2 }])
    expect(stat('콩의 걸음')).toBe('약 3,200 멍보')
    expect(shows('내 걸음 약 1,000 × 3.2')).toBe(true)
    expect(shows(/몸무게/)).toBe(false)
  })

  it('invites to add the weight when the walk was finished without a ratio', async () => {
    await open([{ ...walk(700), ownerSteps: 1_000 }])
    expect(shows('‘우리 강아지’에서 몸무게를 적어 주면 콩의 걸음도 세어 드릴게요.')).toBe(true)
    expect(shows(/멍보|내 걸음/)).toBe(false)
  })

  it('shows no steps for a walk saved without them (WALK-15)', async () => {
    await open([walk(700)])
    expect(stat('거리 (km)')).toBe('0.70')
    expect(shows(/멍보|걸음|몸무게/)).toBe(false)
  })

  it('says so when the walk is not there', async () => {
    await open([walk(500)], 'gone')
    expect(shows('산책 기록을 찾지 못했어요.')).toBe(true)
    expect(screen.getByRole('button', { name: '홈으로' })).toBeDefined()
  })
})
