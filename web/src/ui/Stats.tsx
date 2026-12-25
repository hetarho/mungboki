import styles from './Stats.module.css'

/** What a walk measured, side by side. */
export function Stats({ items }: { items: readonly { label: string; value: string }[] }) {
  return (
    <dl className={styles.stats}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
