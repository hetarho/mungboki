import { Artwork } from '../../ui/Artwork.tsx'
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
            {earned ? (
              <Artwork name="earnedStamp" alt="도장" className={styles.stamp} />
            ) : (
              <span className={`${styles.stamp} ${styles.unearnedStamp}`} />
            )}
          </li>
        ))}
      </ol>
    </Card>
  )
}
