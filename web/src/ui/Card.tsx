import type { ReactNode } from 'react'
import styles from './Card.module.css'

type CardProps = {
  highlighted?: boolean
  children: ReactNode
}

export function Card({ highlighted = false, children }: CardProps) {
  const className = highlighted ? `${styles.card} ${styles.highlighted}` : styles.card
  return <section className={className}>{children}</section>
}
