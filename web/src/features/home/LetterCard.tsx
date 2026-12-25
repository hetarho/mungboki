import type { LastWeek } from '../../domain/motivation/lastWeekLetter.ts'
import {
  LETTER_CLOSINGS,
  letterBody,
  type LetterClosingKey,
} from '../../domain/motivation/letterTexts.ts'
import { Card } from '../../ui/Card.tsx'
import { formatKm } from '../../ui/format.ts'
import styles from './Home.module.css'

type LetterCardProps = {
  dogName: string
  letter: LastWeek & { closing: LetterClosingKey }
}

/** The dog's letter about last week (MOTIVE-13). */
export function LetterCard({ dogName, letter }: LetterCardProps) {
  return (
    <Card highlighted>
      <h2 className={styles.label}>{dogName}의 지난주 편지</h2>
      <p className={styles.letter}>{letterBody(letter, formatKm(letter.distanceMeters))}</p>
      <p className={styles.letter}>{LETTER_CLOSINGS[letter.closing]}</p>
    </Card>
  )
}
