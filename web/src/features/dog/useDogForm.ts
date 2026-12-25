import { useState } from 'react'
import type { Dog, DogRepository, PhotoResizer } from '../../domain/dog.ts'
import type { StorageError } from '../../domain/storageError.ts'
import { dogOf, draftOf, type DogDraft } from './dogDraft.ts'

/** What happened to the last save or photo pick. */
export type DogFormOutcome = 'saved' | 'name' | 'birthYear' | 'unreadable' | StorageError

export type DogFormDeps = {
  dogs: DogRepository
  resizePhoto: PhotoResizer
  currentYear: number
  onSaved?: () => void
}

export function useDogForm(saved: Dog | null, { dogs, resizePhoto, currentYear, onSaved }: DogFormDeps) {
  const [draft, setDraft] = useState(() => draftOf(saved))
  const [savedBreed, setSavedBreed] = useState(saved?.breed)
  const [busy, setBusy] = useState(false)
  const [outcome, setOutcome] = useState<DogFormOutcome | null>(null)

  function change(fields: Partial<DogDraft>) {
    setDraft((current) => ({ ...current, ...fields }))
    setOutcome(null)
  }

  async function pickPhoto(photo: Blob) {
    setBusy(true)
    const resized = await resizePhoto(photo)
    setBusy(false)
    if (resized.ok) change({ photoDataUrl: resized.value })
    else setOutcome(resized.error)
  }

  async function save() {
    const dog = dogOf(draft, currentYear)
    if (!dog.ok) return setOutcome(dog.error)
    setBusy(true)
    const written = await dogs.save(dog.value)
    setBusy(false)
    if (!written.ok) return setOutcome(written.error)
    setDraft(draftOf(dog.value))
    setSavedBreed(dog.value.breed)
    setOutcome('saved')
    onSaved?.()
  }

  return {
    draft,
    /** The breed in the stored profile, not the one being typed. */
    savedBreed,
    busy,
    outcome,
    canSave: !busy && draft.name.trim() !== '',
    change,
    pickPhoto,
    save,
  }
}
