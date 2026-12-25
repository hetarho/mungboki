import { useEffect, useState } from 'react'
import { dogNameOf, type DogRepository } from '../../domain/dog.ts'
import { diaryRecordOf, type DiaryRecord } from '../../domain/motivation/diary.ts'
import type { WalkList, WalkRepository } from '../../domain/walk/walk.ts'

type History = { dogName: string } & (
  | { status: 'failed' }
  | { status: 'loaded'; list: WalkList; record: DiaryRecord }
)

/** Reads the dog's name and the saved walks, newest first. `null` until both are read. */
export function useHistory(walks: WalkRepository, dog: DogRepository): History | null {
  const [history, setHistory] = useState<History | null>(null)

  useEffect(() => {
    let cancelled = false
    void Promise.all([walks.list(), dog.load()]).then(([list, loadedDog]) => {
      if (cancelled) return
      const dogName = dogNameOf(loadedDog)
      setHistory(
        list.ok
          ? { status: 'loaded', dogName, list: list.value, record: diaryRecordOf(list) }
          : { status: 'failed', dogName },
      )
    })
    return () => {
      cancelled = true
    }
  }, [walks, dog])

  return history
}
