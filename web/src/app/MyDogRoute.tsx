import { MyDogScreen } from '../features/dog/MyDogScreen.tsx'
import { useDevices, useRepositories } from './composition.ts'

export function MyDogRoute() {
  const { dog } = useRepositories()
  const { resizePhoto, now } = useDevices()
  return (
    <MyDogScreen
      dogs={dog}
      resizePhoto={resizePhoto}
      currentYear={new Date(now()).getFullYear()}
    />
  )
}
