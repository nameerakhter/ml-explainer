/**
 * Overfitting lesson: fit polynomials of growing degree to the ice-cream days and
 * compare the error on the training days with the error on future days. Pure functions.
 */
import {
  FUTURE_DAYS,
  SMALL_TRAIN_DAYS,
  sampleSpreadDays,
  tempToUnit,
  type SalesDay,
} from './datasets/ice-cream-sales'
import { rootMeanSquaredError } from './evaluation'
import { evaluatePolynomial, fitPolynomial } from './polynomial-fit'

export const MAX_DEGREE = 12

export type PolynomialFit = {
  degree: number
  coefficients: number[]
  predict: (temp: number) => number
  trainMiss: number
  testMiss: number
}

function toUnitPoints(days: readonly SalesDay[]) {
  return days.map((day) => ({ u: tempToUnit(day.temp), y: day.sales }))
}

function miss(predict: (temp: number) => number, days: readonly SalesDay[]) {
  return rootMeanSquaredError(
    days.map((day) => day.sales),
    days.map((day) => predict(day.temp)),
  )
}

/** Fit one polynomial to some training days and grade it on training and future days. */
export function fitDegree(
  degree: number,
  train: readonly SalesDay[] = SMALL_TRAIN_DAYS,
  test: readonly SalesDay[] = FUTURE_DAYS,
): PolynomialFit {
  const coefficients = fitPolynomial(toUnitPoints(train), degree)
  const predict = (temp: number) => evaluatePolynomial(coefficients, tempToUnit(temp))
  return { degree, coefficients, predict, trainMiss: miss(predict, train), testMiss: miss(predict, test) }
}

/** Fits for every degree 0..MAX_DEGREE on the 15 training days. */
export function fitAllDegrees(): PolynomialFit[] {
  return Array.from({ length: MAX_DEGREE + 1 }, (_, degree) => fitDegree(degree))
}

export type FitZone = 'underfit' | 'about-right' | 'overfit'

/**
 * Label a degree by how its test error compares with the best one.
 * Within 25% of the best test error counts as "about right".
 */
export function fitZone(fits: readonly PolynomialFit[], degree: number): FitZone {
  const best = fits.reduce((a, b) => (b.testMiss < a.testMiss ? b : a))
  if (fits[degree].testMiss <= best.testMiss * 1.25) return 'about-right'
  return degree < best.degree ? 'underfit' : 'overfit'
}

export const DAY_COUNTS = [15, 20, 30, 60, 120] as const

/**
 * A wiggly (degree 12) curve trained on notebooks of different sizes.
 * Bigger notebooks keep the original 15 days and add new ones, so "more days" adds to the notebook.
 */
export function fitWithMoreDays(dayCount: number, degree = MAX_DEGREE) {
  const extra = dayCount > SMALL_TRAIN_DAYS.length ? sampleSpreadDays(dayCount - SMALL_TRAIN_DAYS.length, 4) : []
  const train = [...SMALL_TRAIN_DAYS, ...extra]
  return { train, fit: fitDegree(degree, train) }
}
