import styles from './Artwork.module.css'

export type ArtworkName = 'dogAvatar' | 'dogWalking' | 'logo'

type ArtworkProps = {
  name: ArtworkName
  /** What the picture shows, read out in place of it. */
  label: string
}

/** A one-line picture that fills its parent's width, coloured by the tokens (DESIGN-7). */
export function Artwork({ name, label }: ArtworkProps) {
  return (
    <div role="img" aria-label={label} className={`${styles.artwork} ${styles[name]}`}>
      <span className={`${styles.layer} ${styles.ink}`} />
      <span className={`${styles.layer} ${styles.primary}`} />
    </div>
  )
}
