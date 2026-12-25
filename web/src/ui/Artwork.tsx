import defaultDog from '../assets/default-dog.webp'
import earnedStamp from '../assets/earned-stamp.webp'
import historyEmpty from '../assets/history-empty.webp'
import homeHero from '../assets/home-hero.webp'
import styles from './Artwork.module.css'

const artwork = {
  defaultDog: { src: defaultDog, width: 128, height: 128 },
  earnedStamp: { src: earnedStamp, width: 56, height: 56 },
  historyEmpty: { src: historyEmpty, width: 400, height: 200 },
  homeHero: { src: homeHero, width: 400, height: 200 },
} as const

type ArtworkProps = {
  name: keyof typeof artwork
  alt?: string
  className?: string
}

export function Artwork({ name, alt = '', className }: ArtworkProps) {
  return (
    <img
      {...artwork[name]}
      alt={alt}
      className={className ? `${styles.image} ${className}` : styles.image}
    />
  )
}
