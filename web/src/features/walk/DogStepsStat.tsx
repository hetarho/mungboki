import { formatSteps } from '../../ui/format.ts'
import { Stats } from '../../ui/Stats.tsx'

export type DogStepsStatProps = { dogName: string; dogSteps: number }

/** The dog's steps of one walk, under the dog's name (WALK-16). */
export function DogStepsStat({ dogName, dogSteps }: DogStepsStatProps) {
  return <Stats items={[{ label: `${dogName}의 걸음`, value: `${formatSteps(dogSteps)} 멍보` }]} />
}
