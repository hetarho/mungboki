import { nameAsSubject } from '../domain/motivation/greetings.ts'
import type { DogSize } from '../domain/pawSteps/pawStepConfig.ts'
import { ownerSteps, pawStepRatio, pawSteps } from '../domain/pawSteps/pawSteps.ts'
import { formatPawSteps, formatRatio } from './format.ts'
import styles from './PawSteps.module.css'

type PawStepComparisonProps = {
  dogName: string
  dogSize: DogSize
  distanceMeters: number
}

/** The owner's and the dog's steps over one walk, unless it is too short to compare (MOTIVE-10). */
export function PawStepComparison({ dogName, dogSize, distanceMeters }: PawStepComparisonProps) {
  const ratio = pawStepRatio(distanceMeters, dogSize)
  if (ratio === undefined) return null
  const owner = `보호자 ${formatPawSteps(ownerSteps(distanceMeters))}보`
  const dog = `${dogName} ${formatPawSteps(pawSteps(distanceMeters, dogSize))} 멍보`
  return (
    <div className={styles.comparison}>
      <p className={styles.counts}>{`${owner} · ${dog}`}</p>
      <strong>{`${nameAsSubject(dogName)} 보호자보다 ${formatRatio(ratio)} 더 많이 디뎠어요!`}</strong>
    </div>
  )
}
