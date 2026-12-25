import type { DogRepository } from '../../domain/dog.ts'
import { withName } from '../../domain/motivation/greetings.ts'
import type { TimezoneOffsetAt } from '../../domain/motivation/localDay.ts'
import { MOTIVE_CONFIG } from '../../domain/motivation/motivationConfig.ts'
import type { WalkRepository } from '../../domain/walk/walk.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import { formatKm, formatSteps } from '../../ui/format.ts'
import { GoalProgress } from '../../ui/GoalProgress.tsx'
import { Screen } from '../../ui/Screen.tsx'
import { DogCard } from './DogCard.tsx'
import styles from './Home.module.css'
import { StatCard } from './StatCard.tsx'
import { useHome } from './useHome.ts'
import { WeekStampsCard } from './WeekStampsCard.tsx'

type HomeScreenProps = {
  walks: WalkRepository
  dog: DogRepository
  /** Epoch milliseconds. */
  now: () => number
  timezoneOffsetAt: TimezoneOffsetAt
  onStartWalk: () => void
}

/** A streak that is over reads as a fresh start, never as a zero (MOTIVE-4). */
function streakText({ current, best }: { current: number; best: number }): string {
  if (current > 0) return `${current}일`
  return best > 0 ? '새로 시작' : '첫 도장을 기다려요'
}

/**
 * Today's total comes from the ratios saved with the walks, so it shows even when the profile now
 * gives none. Without a total there is an invitation, never a zero (MOTIVE-8, WALK-16).
 */
function dogStepsText(dogSteps: number, hasStepRatio: boolean): { value: string; note?: string } {
  if (dogSteps > 0) return { value: `${formatSteps(dogSteps)} 멍보` }
  if (hasStepRatio) return { value: '산책하며 채워 봐요' }
  return { value: '몸무게를 알려 주세요', note: '‘우리 강아지’에서 적으면 걸음을 세어 드려요' }
}

export function HomeScreen({ walks, dog, now, timezoneOffsetAt, onStartWalk }: HomeScreenProps) {
  const home = useHome(walks, dog, now, timezoneOffsetAt)
  if (!home) return null

  const start = (
    <div className={styles.actions}>
      <Button onClick={onStartWalk}>산책 시작하기</Button>
    </div>
  )

  if (home.status === 'failed') {
    return (
      <Screen title={`${withName(home.dogName)} 산책 갈까요?`}>
        <Card>산책 기록을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</Card>
        {start}
      </Screen>
    )
  }

  const { today, streak } = home
  return (
    <Screen title={home.greeting}>
      <DogCard name={home.dogName} photoDataUrl={home.photoDataUrl}>
        {home.firstDay ? (
          <>
            <p className={styles.line}>오늘 목표는 {formatKm(today.goalMeters)} km예요.</p>
            <p className={styles.line}>
              {formatKm(MOTIVE_CONFIG.minCountedMeters)} km만 걸어도 첫 도장을 받아요.
            </p>
          </>
        ) : (
          <>
            <GoalProgress
              label="오늘 목표"
              distanceMeters={today.distanceMeters}
              goalMeters={today.goalMeters}
            />
            {today.goalMet && <p className={styles.goalMet}>목표 달성!</p>}
          </>
        )}
      </DogCard>
      <div className={styles.statCards}>
        <StatCard
          label="이번 주 거리"
          value={home.weekMeters > 0 ? `${formatKm(home.weekMeters)} km` : '첫 산책을 기다려요'}
          note={home.bestMeters > 0 ? `최고 산책 ${formatKm(home.bestMeters)} km` : undefined}
        />
        <StatCard
          label="연속 산책"
          value={streakText(streak)}
          note={streak.best > 0 ? `최고 ${streak.best}일` : undefined}
        />
        <StatCard
          label={`오늘 ${home.dogName}의 걸음`}
          {...dogStepsText(home.dogSteps, home.hasStepRatio)}
        />
      </div>
      <WeekStampsCard week={home.week} />
      {start}
    </Screen>
  )
}
