import { useEffect, useState } from 'react'
import { dogNameOf, type DogRepository } from '../../domain/dog.ts'
import { diaryRecordOf, type DiaryRecord } from '../../domain/motivation/diary.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'

type SavedWalk =
  | { status: 'loading' | 'missing' }
  | { status: 'found'; walk: Walk; record: DiaryRecord; dogName: string }

/** Reads one walk with the record and the dog its diary line is written from. */
export function useSavedWalk(
  walkId: string | null,
  walks: WalkRepository,
  dog: DogRepository,
): SavedWalk {
  const [saved, setSaved] = useState<SavedWalk>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    const found = walkId === null ? Promise.resolve(null) : walks.find(walkId)
    void Promise.all([found, walks.list(), dog.load()]).then(([result, list, loadedDog]) => {
      if (cancelled) return
      setSaved(
        result?.ok && result.value
          ? {
              status: 'found',
              walk: result.value,
              record: diaryRecordOf(list),
              dogName: dogNameOf(loadedDog),
            }
          : { status: 'missing' },
      )
    })
    return () => {
      cancelled = true
    }
  }, [walkId, walks, dog])

  return saved
}
