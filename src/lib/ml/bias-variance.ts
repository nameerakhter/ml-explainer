/**
 * Bias–variance lesson: imagine many "summers", each giving a fresh 15-day notebook.
 * Fit the same kind of model to each and look at how the fits spread (variance)
 * and how far their average sits from the truth (bias). Pure functions.
 */
import { SALES_NOISE, TEMP_MAX, TEMP_MIN, sampleSpreadDays, tempToUnit, trueSales } from './datasets/ice-cream-sales'
import { meanOf } from './evaluation'
import { evaluatePolynomial, fitPolynomial } from './polynomial-fit'

export const SUMMER_DAYS = 15
export const BV_MAX_DEGREE = 10

/** Temperatures where we compare fitted curves with the truth. */
export const GRID = Array.from({ length: 57 }, (_, i) => TEMP_MIN + (i * (TEMP_MAX - TEMP_MIN)) / 56)

/** The 15 days of summer number `index` (seeded, so every reader sees the same summers). */
export function summer(index: number) {
  return sampleSpreadDays(SUMMER_DAYS, 500 + index)
}

/** Fit a polynomial of the given degree to one summer; return its predictions on GRID. */
export function fitSummer(index: number, degree: number) {
  const days = summer(index)
  const coefficients = fitPolynomial(
    days.map((day) => ({ u: tempToUnit(day.temp), y: day.sales })),
    degree,
  )
  return GRID.map((temp) => evaluatePolynomial(coefficients, tempToUnit(temp)))
}

export type BiasVariance = {
  degree: number
  /** Average over GRID of (average fit − truth)². Squared cups. */
  biasSquared: number
  /** Average over GRID of the variance of the fits. Squared cups. */
  variance: number
  /** Day-to-day luck that no model can predict. Squared cups. */
  noise: number
  /** Expected squared miss on a new day = bias² + variance + noise. */
  total: number
  /** Average fitted curve on GRID. */
  meanCurve: number[]
}

/**
 * Bias² and variance of a degree, measured from `summers` fitted curves.
 * With few curves, the average curve still wobbles by about variance ÷ summers, which would
 * look like bias. We use the unbiased variance and take that wobble out of bias², so the numbers
 * do not depend on how many summers you drew.
 */
export function measureBiasVariance(curves: readonly number[][], degree: number): BiasVariance {
  const count = curves.length
  const meanCurve = GRID.map((_, g) => meanOf(curves.map((curve) => curve[g])))
  const rawBias = meanOf(GRID.map((temp, g) => (meanCurve[g] - trueSales(temp)) ** 2))
  const spread = meanOf(
    GRID.map((_, g) => meanOf(curves.map((curve) => (curve[g] - meanCurve[g]) ** 2))),
  )
  const variance = count > 1 ? (spread * count) / (count - 1) : spread
  const biasSquared = count > 1 ? Math.max(0, rawBias - variance / count) : rawBias
  const noise = SALES_NOISE ** 2
  return { degree, biasSquared, variance, noise, total: biasSquared + variance + noise, meanCurve }
}

/** Bias² / variance / total for every degree, from `summers` simulated summers each. */
export function biasVarianceByDegree(summers = 200): BiasVariance[] {
  return Array.from({ length: BV_MAX_DEGREE + 1 }, (_, degree) =>
    measureBiasVariance(
      Array.from({ length: summers }, (_, s) => fitSummer(s, degree)),
      degree,
    ),
  )
}
