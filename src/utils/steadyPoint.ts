import type { CapturedPoint, HitSample, Point3 } from '../types'

// The user aims, pauses, then taps: the frames just before the tap are the steady ones, the tap itself jolts the phone.
export const AIM_WINDOW_MS = 500
const MIN_SAMPLES = 4
// Beyond this the dot was still sliding across the surface, so the median would be a guess.
const MAX_SPREAD_M = 0.01
// ARCore's position error grows with distance from the camera; raw feature points are roughly twice as noisy as planes.
const RANGE_ERROR_PLANE = 0.01
const RANGE_ERROR_FEATURE = 0.02
const MIN_POINT_ERROR_M = 0.002
// Without depth hardware, ARCore's sense of scale can be off by a few percent across the whole measurement.
const SCALE_ERROR = 0.02

export type SteadyPointResult = { point: CapturedPoint } | { problem: 'noSurface' | 'moving' }

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export const steadyPoint = (samples: HitSample[], now: number): SteadyPointResult => {
  const recent = samples.filter((s) => s.time >= now - AIM_WINDOW_MS)
  const planeHits = recent.filter((s) => s.onPlane)
  const onPlane = planeHits.length >= MIN_SAMPLES
  const used = onPlane ? planeHits : recent
  if (used.length < MIN_SAMPLES) return { problem: 'noSurface' }

  const position: Point3 = [
    median(used.map((s) => s.position[0])),
    median(used.map((s) => s.position[1])),
    median(used.map((s) => s.position[2])),
  ]
  const spread = Math.sqrt(
    used.reduce(
      (sum, s) =>
        sum + (s.position[0] - position[0]) ** 2 + (s.position[1] - position[1]) ** 2 + (s.position[2] - position[2]) ** 2,
      0,
    ) / used.length,
  )
  if (spread > MAX_SPREAD_M) return { problem: 'moving' }

  const range = median(used.map((s) => s.cameraDistance))
  const rangeError = range * (onPlane ? RANGE_ERROR_PLANE : RANGE_ERROR_FEATURE)
  return { point: { position, errorMeters: Math.max(MIN_POINT_ERROR_M, Math.hypot(spread, rangeError)) } }
}

export const lengthError = (a: CapturedPoint, b: CapturedPoint, meters: number): number =>
  Math.hypot(a.errorMeters, b.errorMeters, meters * SCALE_ERROR)
