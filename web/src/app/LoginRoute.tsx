import { Navigate } from 'react-router-dom'
import { LoginScreen } from '../features/login/LoginScreen.tsx'
import { ROUTE_PATHS } from './routePaths.ts'
import { useSignIn } from './signInContext.ts'

export function LoginRoute() {
  const { signedIn, signIn } = useSignIn()
  return signedIn ? <Navigate to={ROUTE_PATHS.home} replace /> : <LoginScreen onSignIn={signIn} />
}
