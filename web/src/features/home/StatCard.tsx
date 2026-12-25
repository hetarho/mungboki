import { Card } from '../../ui/Card.tsx'
import styles from './Home.module.css'

type StatCardProps = {
  label: string
  value: string
  note?: string | undefined
}

export function StatCard({ label, value, note }: StatCardProps) {
  return (
    <Card>
      <h2 className={styles.label}>{label}</h2>
      <p className={styles.value}>{value}</p>
      {note && <p className={styles.label}>{note}</p>}
    </Card>
  )
}
