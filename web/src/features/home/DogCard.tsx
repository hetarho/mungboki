import type { ReactNode } from 'react'
import { Card } from '../../ui/Card.tsx'
import styles from './Home.module.css'

type DogCardProps = {
  name: string
  photoDataUrl: string | undefined
  /** What today holds for the two of them. */
  children: ReactNode
}

export function DogCard({ name, photoDataUrl, children }: DogCardProps) {
  return (
    <Card highlighted>
      <div className={styles.dog}>
        {photoDataUrl ? (
          <img className={styles.avatar} src={photoDataUrl} alt={`${name} 사진`} />
        ) : (
          // Tinted block until the artwork exists (DESIGN-7).
          <div className={styles.avatar} />
        )}
        <h2 className={styles.name}>{name}</h2>
      </div>
      <div className={styles.today}>{children}</div>
    </Card>
  )
}
