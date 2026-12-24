import { goalPercent } from '../../domain/walk/dayProgress.ts'
import { formatKm } from '../../ui/format.ts'
import styles from './GoalProgress.module.css'

type GoalProgressProps = {
  /** Names the goal, such as today's. */
  label: string
  /** Distance of the whole day. */
  distanceMeters: number
  goalMeters: number
}

/** A day's distance against its goal, as distance, percent and a bar (MOTIVE-3). */
export function GoalProgress({ label, distanceMeters, goalMeters }: GoalProgressProps) {
  const percent = goalPercent(distanceMeters, goalMeters)
  const filled = Math.min(percent, 100)
  return (
    <>
      <p className={styles.line}>
        {label} {formatKm(distanceMeters)} / {formatKm(goalMeters)} km · {percent}%
      </p>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={filled}
      >
        <div className={styles.fill} style={{ width: `${filled}%` }} />
      </div>
    </>
  )
}
