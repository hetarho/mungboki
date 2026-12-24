import { useEffect, useState } from 'react'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'

type SavedWalk = { status: 'loading' | 'missing' } | { status: 'found'; walk: Walk }

export function useSavedWalk(walkId: string | null, walks: WalkRepository): SavedWalk {
  const [saved, setSaved] = useState<SavedWalk>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    const found = walkId === null ? Promise.resolve(null) : walks.find(walkId)
    void found.then((result) => {
      if (cancelled) return
      setSaved(
        result?.ok && result.value
          ? { status: 'found', walk: result.value }
          : { status: 'missing' },
      )
    })
    return () => {
      cancelled = true
    }
  }, [walkId, walks])

  return saved
}
