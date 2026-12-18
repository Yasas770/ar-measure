import type { AccuracyCheck } from '../types'

export interface CheckSummary {
  count: number
  meanAbsErrorMeters: number
  meanAbsPercent: number
  // Positive means the phone reads long; a steady bias here is a calibration problem, not noise.
  meanBiasPercent: number
  insideEstimate: number
}

export const checkOffset = (check: Pick<AccuracyCheck, 'trueMeters' | 'measuredMeters'>): number =>
  check.measuredMeters - check.trueMeters

export const isInsideEstimate = (check: Pick<AccuracyCheck, 'trueMeters' | 'measuredMeters' | 'errorMeters'>): boolean =>
  Math.abs(checkOffset(check)) <= check.errorMeters

export const summarizeChecks = (checks: AccuracyCheck[]): CheckSummary | null => {
  if (checks.length === 0) return null
  const mean = (values: number[]): number => values.reduce((a, b) => a + b, 0) / values.length
  return {
    count: checks.length,
    meanAbsErrorMeters: mean(checks.map((c) => Math.abs(checkOffset(c)))),
    meanAbsPercent: mean(checks.map((c) => (Math.abs(checkOffset(c)) / c.trueMeters) * 100)),
    meanBiasPercent: mean(checks.map((c) => (checkOffset(c) / c.trueMeters) * 100)),
    insideEstimate: checks.filter(isInsideEstimate).length,
  }
}
