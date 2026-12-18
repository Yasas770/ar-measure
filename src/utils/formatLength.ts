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

export const formatError = (meters: number, unit: LengthUnit): string =>
  unit === 'metric' ? `±${(meters * 100).toFixed(1)} cm` : `±${(meters / METERS_PER_INCH).toFixed(1)}″`

export const formatSigned = (meters: number, unit: LengthUnit): string => {
  const sign = meters >= 0 ? '+' : '−'
  const size = Math.abs(meters)
  return unit === 'metric' ? `${sign}${(size * 100).toFixed(1)} cm` : `${sign}${(size / METERS_PER_INCH).toFixed(1)}″`
}

// Known reference sizes are exact, so show them to the millimetre (a bank card is 8.56 cm, not 8.6).
export const formatExact = (meters: number, unit: LengthUnit): string =>
  unit === 'metric' ? `${Number((meters * 100).toFixed(2))} cm` : formatLength(meters, unit)
