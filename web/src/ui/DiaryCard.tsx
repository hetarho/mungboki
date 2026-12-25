import { Card } from './Card.tsx'
import styles from './DiaryCard.module.css'

/** One walk in the dog's own words. */
export function DiaryCard({ dogName, line }: { dogName: string; line: string }) {
  return (
    <Card>
      <h2 className={styles.title}>{dogName}의 일기</h2>
      <p className={styles.line}>{line}</p>
    </Card>
  )
}
