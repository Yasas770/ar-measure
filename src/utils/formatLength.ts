import type { LengthUnit } from '../types'

const METERS_PER_INCH = 0.0254

export const formatLength = (meters: number, unit: LengthUnit): string => {
  if (unit === 'metric') {
    return meters < 1 ? `${(meters * 100).toFixed(1)} cm` : `${meters.toFixed(2)} m`
  }
  const totalInches = meters / METERS_PER_INCH
  const feet = Math.floor(totalInches / 12)
  const inches = totalInches - feet * 12
  return feet > 0 ? `${feet}′ ${inches.toFixed(1)}″` : `${inches.toFixed(1)}″`
}
