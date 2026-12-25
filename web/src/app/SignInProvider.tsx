import { useEffect, useState, type ReactNode } from 'react'
import { useRepositories } from './composition.ts'
import { SignInContext, type SignIn } from './signInContext.ts'

/** Reads the sign-in state once and holds it for the visit; renders nothing until it is read. */
export function SignInProvider({ children }: { children: ReactNode }) {
  const { signIn: repository } = useRepositories()
  const [signedIn, setSignedIn] = useState<boolean>()

  useEffect(() => {
    let cancelled = false
    void repository.isSignedIn().then((result) => {
      // A state that cannot be read counts as signed out (AUTH-2).
      if (!cancelled) setSignedIn(result.ok && result.value)
    })
    return () => {
      cancelled = true
    }
  }, [repository])

  if (signedIn === undefined) return null

  const value: SignIn = {
    signedIn,
    signIn() {
      setSignedIn(true)
      // If this cannot be saved, the owner is still signed in until the app is closed (AUTH-2).
      void repository.signIn()
    },
    async signOut() {
      const result = await repository.signOut()
      if (result.ok) setSignedIn(false)
      return result
    },
  }
  return <SignInContext value={value}>{children}</SignInContext>
}
