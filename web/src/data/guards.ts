import type { Dog } from '../domain/dog.ts'
import { DOG_STEPS_CONFIG } from '../domain/dogStepsConfig.ts'
import type { ActiveWalk } from '../domain/walk/activeWalk.ts'
import type { TrackPoint } from '../domain/walk/trackPoint.ts'
import type { Walk } from '../domain/walk/walk.ts'

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isAmount(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0
}

function isFilledString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

function isWithin(value: unknown, min: number, max: number): boolean {
  return isFiniteNumber(value) && value >= min && value <= max
}

function isOptional(value: unknown, isPresent: (present: unknown) => boolean): boolean {
  return value === undefined || isPresent(value)
}

function isTrackPoint(value: unknown): value is TrackPoint {
  return (
    isRecord(value) &&
    isFiniteNumber(value.latitude) &&
    Math.abs(value.latitude) <= 90 &&
    isFiniteNumber(value.longitude) &&
    Math.abs(value.longitude) <= 180 &&
    isAmount(value.accuracyMeters) &&
    isAmount(value.timestamp)
  )
}

function isRoute(value: unknown): value is TrackPoint[] {
  return Array.isArray(value) && value.every(isTrackPoint)
}

export function isDog(value: unknown): value is Dog {
  return (
    isRecord(value) &&
    isFilledString(value.name) &&
    isOptional(value.breed, (breed) => typeof breed === 'string') &&
    isOptional(value.weightKg, (weight) =>
      isWithin(weight, DOG_STEPS_CONFIG.weightMinKg, DOG_STEPS_CONFIG.weightMaxKg),
    ) &&
    isOptional(value.observedStepRatio, (ratio) =>
      isWithin(ratio, DOG_STEPS_CONFIG.observedRatioMin, DOG_STEPS_CONFIG.observedRatioMax),
    ) &&
    isOptional(value.birthYear, Number.isInteger) &&
    isOptional(value.photoDataUrl, (url) => typeof url === 'string' && url.startsWith('data:image/')) &&
    isAmount(value.dailyGoalKm) &&
    value.dailyGoalKm > 0
  )
}

export function isWalk(value: unknown): value is Walk {
  return (
    isRecord(value) &&
    isFilledString(value.id) &&
    isAmount(value.startedAt) &&
    isAmount(value.durationMs) &&
    isAmount(value.distanceMeters) &&
    isRoute(value.route) &&
    isAmount(value.goalMetersAtFinish) &&
    isOptional(value.ownerSteps, (steps) => Number.isInteger(steps) && isAmount(steps)) &&
    isOptional(value.stepRatio, (ratio) => isAmount(ratio) && ratio > 0)
  )
}

export function isActiveWalk(value: unknown): value is ActiveWalk {
  return (
    isRecord(value) &&
    (value.status === 'walking' || value.status === 'paused') &&
    isAmount(value.startedAt) &&
    isAmount(value.durationMs) &&
    isAmount(value.countedUntil) &&
    isAmount(value.distanceMeters) &&
    isRoute(value.route)
  )
}

export function isWalkIndex(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isFilledString)
}
