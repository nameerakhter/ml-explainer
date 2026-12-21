/**
 * Cross-validation lesson: grade a model with little data by rotating which days are held out.
 * Pure functions, no React.
 */
import { FUTURE_DAYS, sampleSpreadDays, type SalesDay } from './datasets/ice-cream-sales'
import { kFolds, meanOf, range, seededRandom, shuffled } from './evaluation'
import { fitDegree, type PolynomialFit } from './overfitting'

/** A small notebook: 20 days. Too few to give up a big test set. */
export const CV_DAYS = sampleSpreadDays(20, 3)
export const CV_DEGREE_MAX = 8

export type FoldResult = {
  fold: number
  /** Row numbers (in the notebook) held out in this round. */
  validationRows: number[]
  trainRows: number[]
  fit: PolynomialFit
  /** Typical miss in cups on the held-out days. */
  miss: number
}

export type CrossValidation = {
  folds: FoldResult[]
  /** Average of the fold grades. */
  score: number
}

function pick(days: readonly SalesDay[], rows: readonly number[]) {
  return rows.map((row) => days[row])
}

/** Run k-fold cross-validation for one polynomial degree. */
export function crossValidate(days: readonly SalesDay[], degree: number, k: number, seed: number): CrossValidation {
  const groups = kFolds(days.length, k, seed)
  const folds = groups.map((validationRows, fold) => {
    const held = new Set(validationRows)
    const trainRows = range(days.length).filter((row) => !held.has(row))
    const fit = fitDegree(degree, pick(days, trainRows), pick(days, validationRows))
    return { fold, validationRows, trainRows, fit, miss: fit.testMiss }
  })
  return { folds, score: meanOf(folds.map((f) => f.miss)) }
}

/** CV score for every degree 0..CV_DEGREE_MAX, plus the true miss on 200 future days. */
export function scoreEveryDegree(days: readonly SalesDay[], k: number, seed: number) {
  return Array.from({ length: CV_DEGREE_MAX + 1 }, (_, degree) => ({
    degree,
    cvScore: crossValidate(days, degree, k, seed).score,
    futureMiss: fitDegree(degree, days, FUTURE_DAYS).testMiss,
  }))
}

/** One 75/25 holdout: train on 15 random days, grade on the other 5. */
export function holdoutScore(days: readonly SalesDay[], degree: number, seed: number) {
  const order = shuffled(range(days.length), seededRandom(seed))
  const validation = order.slice(0, Math.round(days.length / 4))
  const train = order.slice(validation.length)
  return fitDegree(degree, pick(days, train), pick(days, validation)).testMiss
}

export const SELECTION_NOTEBOOKS = 200
export const SELECTION_MAX_DEGREE = 6

/**
 * Selection experiment. For many fresh 20-day notebooks, pick a degree two ways
 * (one holdout vs. 5-fold CV), then measure how well the picked degree really does on future days.
 */
export function simulateSelection() {
  const picks = { holdout: [] as number[], cv: [] as number[] }
  const futureMiss = { holdout: [] as number[], cv: [] as number[] }
  for (let n = 0; n < SELECTION_NOTEBOOKS; n++) {
    const days = sampleSpreadDays(20, 7000 + n)
    const degrees = range(SELECTION_MAX_DEGREE + 1)
    const holdout = degrees.map((d) => holdoutScore(days, d, 900 + n))
    const cv = degrees.map((d) => crossValidate(days, d, 5, 900 + n).score)
    const argmin = (values: number[]) => values.indexOf(Math.min(...values))
    const h = argmin(holdout)
    const c = argmin(cv)
    picks.holdout.push(h)
    picks.cv.push(c)
    futureMiss.holdout.push(fitDegree(h, days, FUTURE_DAYS).testMiss)
    futureMiss.cv.push(fitDegree(c, days, FUTURE_DAYS).testMiss)
  }
  return { picks, futureMiss }
}
