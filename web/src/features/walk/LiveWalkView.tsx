import { goalPercent } from '../../domain/walk/dayProgress.ts'
import { paceMinutesPerKm } from '../../domain/walk/pace.ts'
import { signalState, type SignalState } from '../../domain/walk/signalState.ts'
import type { LiveWalkSession } from '../../domain/walk/walkSession.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import { RouteMap } from './RouteMap.tsx'
import { formatDuration, formatKm, formatPace } from './walkFormat.ts'
import styles from './WalkingScreen.module.css'

const SIGNAL_LABELS: Record<SignalState, string> = {
  good: 'GPS 좋음',
  weak: 'GPS 약함',
  lost: 'GPS 끊김',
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
  const percent = today ? goalPercent(today.distanceMeters, today.goalMeters) : 0
  const stats = [
    { label: '거리 (km)', value: formatKm(session.distanceMeters) },
    { label: '시간', value: formatDuration(session.durationMs) },
    {
      label: '페이스 (/km)',
      value: formatPace(paceMinutesPerKm(session.durationMs, session.distanceMeters)),
    },
  ]
  return (
    <>
      <p className={`${styles.signal} ${styles[signal]}`}>
        {SIGNAL_LABELS[signal]}
        {isPaused && ' · 잠깐 쉬는 중'}
      </p>
      <RouteMap route={session.route} position={session.lastReading} />
      <Card>
        <dl className={styles.stats}>
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt className={styles.label}>{label}</dt>
              <dd className={styles.value}>{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      {today && (
        <Card>
          <p className={styles.line}>
            오늘 목표 {formatKm(today.distanceMeters)} / {formatKm(today.goalMeters)} km · {percent}%
          </p>
          <div
            className={styles.track}
            role="progressbar"
            aria-label="오늘 목표"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(percent, 100)}
          >
            <div className={styles.fill} style={{ width: `${Math.min(percent, 100)}%` }} />
          </div>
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
