import styles from './TodayWish.module.css'

type TodayWishProps = {
  dogName: string
  /** What the dog says about its wish. */
  text: string
}

/** The dog's small wish for the day, in its own words (MOTIVE-12). */
export function TodayWish({ dogName, text }: TodayWishProps) {
  return (
    <>
      <p className={styles.label}>{dogName}의 오늘 소원</p>
      <p className={styles.text}>{text}</p>
    </>
  )
}
