import type { Point3 } from '../types'

export const distanceBetween = (a: Point3, b: Point3): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

export const midpoint = (a: Point3, b: Point3): Point3 => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
  (a[2] + b[2]) / 2,
]
