import { Card } from '../../ui/Card.tsx'
import styles from './Home.module.css'

const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'] as const

/** Monday to Sunday of this week, with earned stamps and today marked (MOTIVE-5). */
export function WeekStampsCard({ week }: { week: readonly { earned: boolean; today: boolean }[] }) {
  return (
    <Card>
      <h2 className={styles.label}>이번 주 도장</h2>
      <ol className={styles.week}>
        {week.map(({ earned, today }, index) => (
          <li
            key={WEEKDAYS[index]}
            className={today ? `${styles.day} ${styles.todayMark}` : styles.day}
            aria-current={today ? 'date' : undefined}
          >
            {WEEKDAYS[index]}
            {/* A plain tinted dot until the stamp artwork exists (DESIGN-7). */}
            {earned ? (
              <span className={`${styles.stamp} ${styles.earned}`} role="img" aria-label="도장" />
            ) : (
              <span className={styles.stamp} />
            )}
          </li>
        ))}
      </ol>
    </Card>
  )
}
