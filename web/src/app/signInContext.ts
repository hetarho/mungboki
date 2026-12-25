import { createContext, useContext } from 'react'
import type { Result } from '../domain/result.ts'
import type { StorageError } from '../domain/storageError.ts'

export type SignIn = {
  signedIn: boolean
  signIn: () => void
  /** Signs out only when the stored state could be cleared. */
  signOut: () => Promise<Result<void, StorageError>>
}

export const SignInContext = createContext<SignIn | null>(null)

export function useSignIn(): SignIn {
  const signIn = useContext(SignInContext)
  if (!signIn) throw new Error('useSignIn needs a SignInProvider')
  return signIn
}
