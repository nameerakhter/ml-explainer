/**
 * Simulations for the train/validation/test lesson. Pure functions, no React.
 */
import { NOTEBOOK_DAYS, sampleDays, tempToUnit, type SalesDay } from './datasets/ice-cream-sales'
import { connectTheDots, rootMeanSquaredError, seededRandom, shuffled, stratifiedSplit } from './evaluation'
import { evaluatePolynomial, fitPolynomial } from './polynomial-fit'

export type SalesModel = (temp: number) => number

/** Smooth model: a cubic curve fitted by least squares. */
export function fitSmoothCurve(days: readonly SalesDay[], degree = 3): SalesModel {
  const coefficients = fitPolynomial(
    days.map((day) => ({ u: tempToUnit(day.temp), y: day.sales })),
    degree,
  )
  return (temp) => evaluatePolynomial(coefficients, tempToUnit(temp))
}

/** Memorizer: connects the training dots, so it is perfect on them. */
export function fitMemorizer(days: readonly SalesDay[]): SalesModel {
  return connectTheDots(days.map((day) => ({ x: day.temp, y: day.sales })))
}

/** Typical miss, in cups, of a model on some days. */
export function typicalMiss(model: SalesModel, days: readonly SalesDay[]): number {
  return rootMeanSquaredError(
    days.map((day) => day.sales),
    days.map((day) => model(day.temp)),
  )
}

/**
 * Split the 40-day notebook into training and test days.
 * The split is stratified by temperature, so cold, mild and hot days land in both parts.
 */
export function splitNotebook(testFraction: number, seed: number) {
  const { train, test } = stratifiedSplit(
    NOTEBOOK_DAYS.map((day) => day.temp),
    testFraction,
    seed,
  )
  return {
    train: train.map((i) => NOTEBOOK_DAYS[i]),
    test: test.map((i) => NOTEBOOK_DAYS[i]),
  }
}

/** Test-set grade (typical miss of the smooth curve) for one random split. */
export function gradeOneSplit(testFraction: number, seed: number) {
  const { train, test } = splitNotebook(testFraction, seed)
  const model = fitSmoothCurve(train)
  return { trainCount: train.length, testCount: test.length, testMiss: typicalMiss(model, test) }
}

export const PEEK_MAX_MODELS = 50
const PEEK_EXPERIMENTS = 400
const PEEK_SET_SIZE = 10

/**
 * "Peeking" experiment. We build PEEK_MAX_MODELS reasonable candidate models, then repeat many times:
 * draw a 10-day set we are allowed to look at, pick the candidate that scores best on it, and also
 * grade that winner on a fresh 10-day set it was not chosen with.
 * Returns, for every number of candidates n = 1..50, the average grade on both sets.
 * With n = 1 the two grades match on average; with more candidates the peeked grade gets too rosy.
 */
export function simulatePeeking() {
  const rng = seededRandom(5)
  const training = NOTEBOOK_DAYS.slice(0, 30)
  const candidates = Array.from({ length: PEEK_MAX_MODELS }, () => {
    const degree = 1 + Math.floor(rng() * 5)
    const subset = shuffled(training, rng).slice(0, 20)
    return fitSmoothCurve(subset, degree)
  })

  const peekedSum = new Array<number>(PEEK_MAX_MODELS).fill(0)
  const freshSum = new Array<number>(PEEK_MAX_MODELS).fill(0)
  for (let e = 0; e < PEEK_EXPERIMENTS; e++) {
    const peekSet = sampleDays(PEEK_SET_SIZE, 1000 + e)
    const freshSet = sampleDays(PEEK_SET_SIZE, 5000 + e)
    const peekScores = candidates.map((model) => typicalMiss(model, peekSet))
    let best = 0
    for (let n = 1; n <= PEEK_MAX_MODELS; n++) {
      if (peekScores[n - 1] < peekScores[best]) best = n - 1
      peekedSum[n - 1] += peekScores[best]
      freshSum[n - 1] += typicalMiss(candidates[best], freshSet)
    }
  }
  return peekedSum.map((sum, i) => ({
    models: i + 1,
    peeked: sum / PEEK_EXPERIMENTS,
    fresh: freshSum[i] / PEEK_EXPERIMENTS,
  }))
}
