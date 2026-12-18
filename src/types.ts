export type Point3 = [number, number, number]

export type TrackingIssue = 'starting' | 'tooFast' | 'tooDark' | 'noTexture' | null

export type LengthUnit = 'metric' | 'imperial'

export interface Measurement {
  id: string
  label: string
  meters: number
  createdAt: number
}

export interface Room {
  id: string
  name: string
  measurements: Measurement[]
}
