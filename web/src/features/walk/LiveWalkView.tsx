import { gaitOf, type Gait } from '../../domain/walk/gait.ts'
import { signalState, type SignalState } from '../../domain/walk/signalState.ts'
import type { LiveWalkSession } from '../../domain/walk/walkSession.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import { formatDuration, formatKm } from '../../ui/format.ts'
import { RouteMap } from '../../ui/RouteMap.tsx'
import { Stats } from '../../ui/Stats.tsx'
import { GoalProgress } from '../../ui/GoalProgress.tsx'
import styles from './WalkingScreen.module.css'

const SIGNAL_LABELS: Record<SignalState, string> = {
  good: 'GPS 좋음',
  weak: 'GPS 약함',
  lost: 'GPS 끊김',
}

const GAIT_LABELS: Record<Gait, string> = {
  unhurried: '느긋느긋',
  trotting: '총총총',
  dashing: '우다다',
}

type LiveWalkViewProps = {
  session: LiveWalkSession
  /** The time the signal state is judged at. */
  clock: number
  /** Distance walked today, this walk included, against the goal. `null` while unknown. */
  today: { distanceMeters: number; goalMeters: number } | null
  onPause: () => void
  onResume: () => void
  onFinish: () => void
}

export function LiveWalkView({
  session,
  clock,
  today,
  onPause,
  onResume,
  onFinish,
}: LiveWalkViewProps) {
  const signal = signalState(session.lastReading, clock)
  const isPaused = session.status === 'paused'
  const gait = gaitOf(session.durationMs, session.distanceMeters)
  const stats = [
    { label: '거리 (km)', value: formatKm(session.distanceMeters) },
    { label: '시간', value: formatDuration(session.durationMs) },
    { label: '걸음새', value: gait ? GAIT_LABELS[gait] : '–' },
  ]
  return (
    <>
      <p className={`${styles.signal} ${styles[signal]}`}>
        {SIGNAL_LABELS[signal]}
        {isPaused && ' · 잠깐 쉬는 중'}
      </p>
      <RouteMap route={session.route} position={session.lastReading} />
      <Card>
        <Stats items={stats} />
      </Card>
      {today && (
        <Card>
          <GoalProgress label="오늘 목표" {...today} />
        </Card>
      )}
      <div className={styles.actions}>
        <Button onClick={isPaused ? onResume : onPause}>
          {isPaused ? '이어서 걷기' : '일시정지'}
        </Button>
        <button type="button" className={styles.secondary} onClick={onFinish}>
          산책 끝내기
        </button>
      </div>
    </>
  )
}
