import { MyDogScreen } from '../features/dog/MyDogScreen.tsx'
import { useDevices, useRepositories } from './composition.ts'
import { useSignIn } from './signInContext.ts'

export function MyDogRoute() {
  const { dog } = useRepositories()
  const { resizePhoto, now } = useDevices()
  const { signOut } = useSignIn()
  return (
    <MyDogScreen
      dogs={dog}
      resizePhoto={resizePhoto}
      currentYear={new Date(now()).getFullYear()}
      onLogout={signOut}
    />
  )
}
