import defaultDog from '../assets/default-dog.webp'
import earnedStamp from '../assets/earned-stamp.webp'
import historyEmpty from '../assets/history-empty.webp'
import homeHero from '../assets/home-hero.webp'
import locationHelp from '../assets/location-help.webp'
import resultGoalMet from '../assets/result-goal-met.webp'
import resultShortWalk from '../assets/result-short-walk.webp'
import resultStampEarned from '../assets/result-stamp-earned.webp'
import setupWelcome from '../assets/setup-welcome.webp'
import walkFinding from '../assets/walk-finding.webp'
import walkReady from '../assets/walk-ready.webp'
import styles from './Artwork.module.css'

const artwork = {
  defaultDog: { src: defaultDog, width: 128, height: 128 },
  earnedStamp: { src: earnedStamp, width: 56, height: 56 },
  historyEmpty: { src: historyEmpty, width: 400, height: 200 },
  homeHero: { src: homeHero, width: 400, height: 200 },
  locationHelp: { src: locationHelp, width: 320, height: 160 },
  resultGoalMet: { src: resultGoalMet, width: 400, height: 200 },
  resultShortWalk: { src: resultShortWalk, width: 400, height: 200 },
  resultStampEarned: { src: resultStampEarned, width: 400, height: 200 },
  setupWelcome: { src: setupWelcome, width: 320, height: 160 },
  walkFinding: { src: walkFinding, width: 320, height: 160 },
  walkReady: { src: walkReady, width: 320, height: 160 },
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
