import { PAW_STEP_CONFIG, type DogSize } from './pawStepConfig.ts'

const { breedKeywords, defaultSize } = PAW_STEP_CONFIG

/** Longest first, so that "스탠다드푸들" is found before the "푸들" inside it. */
const KEYWORD_SIZES = (['small', 'medium', 'large'] as const)
  .flatMap((size) => breedKeywords[size].map((keyword) => ({ keyword, size })))
  .sort((a, b) => b.keyword.length - a.keyword.length)

/** The size of the breed as the owner typed it. */
export function dogSizeOfBreed(breed: string | undefined): DogSize {
  const typed = (breed ?? '').replace(/\s/g, '').toLowerCase()
  return KEYWORD_SIZES.find(({ keyword }) => typed.includes(keyword))?.size ?? defaultSize
}
