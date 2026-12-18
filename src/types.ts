export type Point3 = [number, number, number]

export type TrackingIssue = 'starting' | 'tooFast' | 'tooDark' | 'noTexture' | null

export type LengthUnit = 'metric' | 'imperial'

export interface HitSample {
  position: Point3
  cameraDistance: number
  onPlane: boolean
  time: number
}

export interface CapturedPoint {
  position: Point3
  errorMeters: number
}

export interface Measurement {
  id: string
  label: string
  meters: number
  errorMeters?: number
  createdAt: number
}

export interface Room {
  id: string
  name: string
  measurements: Measurement[]
}

export interface Reference {
  id: string
  name: string
  edge: string
  meters: number
}

export interface AccuracyCheck {
  id: string
  reference: string
  trueMeters: number
  measuredMeters: number
  errorMeters: number
  createdAt: number
}
