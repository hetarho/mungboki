import { useEffect, useState } from 'react'
import { dogNameOf, type DogRepository } from '../../domain/dog.ts'
import { diaryRecordOf, type DiaryRecord } from '../../domain/motivation/diary.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'

type WalkResult =
  | { status: 'loading' | 'missing' }
  /** `walks` holds every saved walk that could be read, this one included. */
  | { status: 'found'; walk: Walk; walks: Walk[]; record: DiaryRecord; dogName: string }

/** Reads the finished walk and what its outcome is judged with. */
export function useWalkResult(
  walkId: string | null,
  walks: WalkRepository,
  dog: DogRepository,
): WalkResult {
  const [result, setResult] = useState<WalkResult>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    void Promise.all([walks.list(), dog.load()]).then(([list, loadedDog]) => {
      if (cancelled) return
      const all = list.ok ? list.value.walks : []
      const walk = all.find(({ id }) => id === walkId)
      setResult(
        walk
          ? { status: 'found', walk, walks: all, record: diaryRecordOf(list), dogName: dogNameOf(loadedDog) }
          : { status: 'missing' },
      )
    })
    return () => {
      cancelled = true
    }
  }, [walkId, walks, dog])

  return result
}
