import styles from './Stats.module.css'

type StatsProps = {
  items: readonly { label: string; value: string }[]
  emphasizeFirst?: boolean
}

export function Stats({ items, emphasizeFirst = false }: StatsProps) {
  return (
    <dl className={emphasizeFirst ? `${styles.stats} ${styles.emphasizeFirst}` : styles.stats}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
