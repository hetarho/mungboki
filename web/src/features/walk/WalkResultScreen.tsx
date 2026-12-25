import type { DogRepository } from '../../domain/dog.ts'
import { withName } from '../../domain/motivation/greetings.ts'
import { localDayOf, type TimezoneOffsetAt } from '../../domain/motivation/localDay.ts'
import { MOTIVE_CONFIG } from '../../domain/motivation/motivationConfig.ts'
import { dayProgress, earnsStamp } from '../../domain/motivation/progress.ts'
import { pawSteps } from '../../domain/pawSteps/pawSteps.ts'
import type { WalkRepository } from '../../domain/walk/walk.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import { formatDate, formatDuration, formatKm } from '../../ui/format.ts'
import { PawStepCelebration } from '../../ui/PawStepCelebration.tsx'
import { PawStepComparison } from '../../ui/PawStepComparison.tsx'
import { PawSteps } from '../../ui/PawSteps.tsx'
import { RouteMap } from '../../ui/RouteMap.tsx'
import { Screen } from '../../ui/Screen.tsx'
import { Stats } from '../../ui/Stats.tsx'
import { GoalProgress } from '../../ui/GoalProgress.tsx'
import { useWalkResult } from './useWalkResult.ts'
import styles from './WalkResultScreen.module.css'

type WalkResultScreenProps = {
  /** `null` when the address names no walk. */
  walkId: string | null
  walks: WalkRepository
  dog: DogRepository
  /** Epoch milliseconds. */
  now: () => number
  timezoneOffsetAt: TimezoneOffsetAt
  onDone: () => void
}

export function WalkResultScreen({
  walkId,
  walks,
  dog,
  now,
  timezoneOffsetAt,
  onDone,
}: WalkResultScreenProps) {
  const result = useWalkResult(walkId, walks, dog)
  const done = (
    <div className={styles.actions}>
      <Button onClick={onDone}>홈으로</Button>
    </div>
  )

  if (result.status !== 'found') {
    return (
      <Screen title="산책 결과">
        {result.status === 'missing' && (
          <>
            <Card>산책 기록을 찾지 못했어요.</Card>
            {done}
          </>
        )}
      </Screen>
    )
  }

  const { walk, dogName, dogSize } = result
  const day = dayProgress(result.walks, walk.goalMetersAtFinish, walk.startedAt, timezoneOffsetAt)
  const openedAt = now()
  // A walk finished from a saved session can belong to an earlier day (MOTIVE-7).
  const isToday =
    localDayOf(walk.startedAt, timezoneOffsetAt) === localDayOf(openedAt, timezoneOffsetAt)
  // 만보 is about today, whichever day the shown walk belongs to (MOTIVE-10).
  const today = dayProgress(result.walks, walk.goalMetersAtFinish, openedAt, timezoneOffsetAt)
  const dayName = isToday ? '오늘' : '이날'

  function headline() {
    if (day.goalMet) return `${withName(dogName)} ${dayName} 목표를 다 걸었어요. 정말 멋져요!`
    if (!earnsStamp(walk.distanceMeters)) {
      return `짧게 바람 쐬고 왔네요. ${withName(dogName)} 나간 것만으로도 좋아요!`
    }
    return `${withName(dogName)} 즐거운 산책이었어요!`
  }

  return (
    <Screen title="산책 결과">
      <Card highlighted>
        <strong>{headline()}</strong>
      </Card>
      <Card>
        <p className={styles.date}>{formatDate(walk.startedAt)}</p>
        <PawSteps label="이번 산책 멍보" steps={pawSteps(walk.distanceMeters, dogSize)} />
        <PawStepComparison
          dogName={dogName}
          dogSize={dogSize}
          distanceMeters={walk.distanceMeters}
        />
        <PawStepCelebration dogName={dogName} steps={pawSteps(today.distanceMeters, dogSize)} />
        <Stats
          items={[
            { label: '거리 (km)', value: formatKm(walk.distanceMeters) },
            { label: '시간', value: formatDuration(walk.durationMs) },
          ]}
        />
      </Card>
      {walk.route.length > 0 ? (
        <RouteMap route={walk.route} />
      ) : (
        <Card>이번 산책은 지도에 그릴 길이 없어요.</Card>
      )}
      <Card>
        <GoalProgress
          label={`${dayName} 목표`}
          distanceMeters={day.distanceMeters}
          goalMeters={day.goalMeters}
        />
        {day.goalMet && <p className={styles.goalMet}>목표 달성!</p>}
      </Card>
      <Card>
        {day.stamped ? (
          <div className={styles.stamp}>
            {/* Tinted block until the stamp artwork exists (DESIGN-7). */}
            <span className={styles.stampMark} aria-hidden />
            <strong>{dayName} 도장을 받았어요!</strong>
          </div>
        ) : (
          <p className={styles.hint}>
            도장은 하루에 모두 합쳐 {formatKm(MOTIVE_CONFIG.minCountedMeters)} km를 걸으면 받아요.
          </p>
        )}
      </Card>
      {done}
    </Screen>
  )
}
