export const DOG_CONFIG = {
  /** The daily goal until the owner sets one (DOG-2). */
  goalDefaultKm: 2,
  /** The daily goal moves by this much, between the two limits. */
  goalStepKm: 0.5,
  goalMinKm: 0.5,
  goalMaxKm: 10,
  /** The longer side of a saved photo, at most. */
  photoMaxPx: 512,
  photoJpegQuality: 0.85,
  /** A birth year further back than this is taken for a typing mistake. */
  oldestAgeYears: 40,
  /** What the app calls the dog while no profile can be read. */
  unnamedName: '강아지',
} as const
