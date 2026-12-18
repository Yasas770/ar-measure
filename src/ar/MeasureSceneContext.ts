import { createContext, useContext } from 'react'
import type { HitSample, LengthUnit, Point3, TrackingIssue } from '../types'

export interface MeasureSceneState {
  points: Point3[]
  unit: LengthUnit
  samplesRef: { current: HitSample[] }
  onSurfaceChange: (found: boolean) => void
  onTrackingChange: (issue: TrackingIssue) => void
}

export const MeasureSceneContext = createContext<MeasureSceneState | null>(null)

export const useMeasureScene = (): MeasureSceneState => {
  const value = useContext(MeasureSceneContext)
  if (!value) throw new Error('MeasureScene must render inside MeasureSceneContext')
  return value
}
