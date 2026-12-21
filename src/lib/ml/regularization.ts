/**
 * Regularization lesson: a degree-12 polynomial on 15 days, held back by an
 * L2 (ridge) or L1 (lasso) penalty on its weights. Pure functions, no React.
 *
 * Features x, x², …, x¹² are standardized on the training days (mean 0, standard
 * deviation 1) so that one penalty treats every weight fairly. The intercept is not penalized.
 */
import { FUTURE_DAYS, SMALL_TRAIN_DAYS, tempToUnit, type SalesDay } from './datasets/ice-cream-sales'
import { meanOf, rootMeanSquaredError, stdOf } from './evaluation'
import { solveLeastSquares } from './polynomial-fit'

export const REG_DEGREE = 12
export type Penalty = 'l2' | 'l1'

type Scaler = { means: number[]; stds: number[] }

function rawFeatures(temp: number): number[] {
  const u = tempToUnit(temp)
  const row: number[] = []
  let power = 1
  for (let p = 1; p <= REG_DEGREE; p++) {
    power *= u
    row.push(power)
  }
  return row
}

function makeScaler(days: readonly SalesDay[]): Scaler {
  const rows = days.map((day) => rawFeatures(day.temp))
  const means = rows[0].map((_, j) => meanOf(rows.map((row) => row[j])))
  const stds = rows[0].map((_, j) => stdOf(rows.map((row) => row[j])) || 1)
  return { means, stds }
}

function scaled(temp: number, scaler: Scaler): number[] {
  return rawFeatures(temp).map((value, j) => (value - scaler.means[j]) / scaler.stds[j])
}

export type RegularizedFit = {
  penalty: Penalty
  lambda: number
  intercept: number
  /** Weights on the standardized features x, x², …, x¹². */
  weights: number[]
  predict: (temp: number) => number
  trainMiss: number
  testMiss: number
}

/** Soft-threshold: shrink towards 0 by t, and snap to exactly 0 inside [-t, t]. */
function softThreshold(value: number, t: number) {
  if (value > t) return value - t
  if (value < -t) return value + t
  return 0
}

/**
 * Lasso by coordinate descent on standardized columns.
 * Minimizes (1/2n)·Σ(y − Xw)² + λ·Σ|w|.
 */
function lasso(X: number[][], y: number[], lambda: number, start?: number[]): number[] {
  const n = X.length
  const p = X[0].length
  const w = start ? [...start] : new Array<number>(p).fill(0)
  const residual = y.map((yi, i) => yi - X[i].reduce((sum, xij, j) => sum + xij * w[j], 0))
  for (let sweep = 0; sweep < 20000; sweep++) {
    let maxChange = 0
    for (let j = 0; j < p; j++) {
      let rho = 0
      for (let i = 0; i < n; i++) rho += X[i][j] * (residual[i] + X[i][j] * w[j])
      rho /= n
      const next = softThreshold(rho, lambda)
      const change = next - w[j]
      if (change !== 0) {
        for (let i = 0; i < n; i++) residual[i] -= X[i][j] * change
        w[j] = next
        maxChange = Math.max(maxChange, Math.abs(change))
      }
    }
    if (maxChange < 1e-7) break
  }
  return w
}

/**
 * Fit the degree-12 curve with a penalty of strength lambda.
 * L2 minimizes (1/n)·Σ(y − ŷ)² + λ·Σw². L1 minimizes (1/2n)·Σ(y − ŷ)² + λ·Σ|w|.
 */
export function fitRegularized(
  penalty: Penalty,
  lambda: number,
  train: readonly SalesDay[] = SMALL_TRAIN_DAYS,
  test: readonly SalesDay[] = FUTURE_DAYS,
  warmStart?: number[],
): RegularizedFit {
  const scaler = makeScaler(train)
  const X = train.map((day) => scaled(day.temp, scaler))
  const yMean = meanOf(train.map((day) => day.sales))
  const y = train.map((day) => day.sales - yMean)
  const weights =
    penalty === 'l2'
      ? solveLeastSquares(X, y, new Array<number>(REG_DEGREE).fill(train.length * lambda))
      : lasso(X, y, lambda, warmStart)
  const predict = (temp: number) =>
    yMean + scaled(temp, scaler).reduce((sum, value, j) => sum + value * weights[j], 0)
  const miss = (days: readonly SalesDay[]) =>
    rootMeanSquaredError(
      days.map((day) => day.sales),
      days.map((day) => predict(day.temp)),
    )
  return { penalty, lambda, intercept: yMean, weights, predict, trainMiss: miss(train), testMiss: miss(test) }
}

/** λ values on the slider: 10^-6 … 10^2.5 in steps of 0.25 on the log scale. */
export const LAMBDA_EXPONENTS = Array.from({ length: 35 }, (_, i) => -6 + i * 0.25)

/** Fits for every λ on the slider, for one penalty. Lasso fits warm-start from the previous λ. */
export function regularizationPath(penalty: Penalty): RegularizedFit[] {
  const fits: RegularizedFit[] = []
  for (let i = LAMBDA_EXPONENTS.length - 1; i >= 0; i--) {
    const previous = fits[0]
    fits.unshift(fitRegularized(penalty, 10 ** LAMBDA_EXPONENTS[i], undefined, undefined, previous?.weights))
  }
  return fits
}

/* ------------------------------------------------------------------ */
/* Two-weight picture: why L1 gives exact zeros and L2 does not.       */
/* ------------------------------------------------------------------ */

export type Vec2 = { w1: number; w2: number }

/** A bowl-shaped loss over two weights, lowest at BEST_WEIGHTS. */
export const BEST_WEIGHTS: Vec2 = { w1: 2.5, w2: 0.4 }
const BOWL = { a: 1, b: 0.6, c: 1 } // loss = a·d1² + 2b·d1·d2 + c·d2²

export function bowlLoss(w: Vec2): number {
  const d1 = w.w1 - BEST_WEIGHTS.w1
  const d2 = w.w2 - BEST_WEIGHTS.w2
  return BOWL.a * d1 * d1 + 2 * BOWL.b * d1 * d2 + BOWL.c * d2 * d2
}

/** Points on the loss contour at the given level (an ellipse around BEST_WEIGHTS). */
export function bowlContour(level: number, steps = 120): Vec2[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const theta = (2 * Math.PI * i) / steps
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    const r = Math.sqrt(level / (BOWL.a * c * c + 2 * BOWL.b * c * s + BOWL.c * s * s))
    return { w1: BEST_WEIGHTS.w1 + r * c, w2: BEST_WEIGHTS.w2 + r * s }
  })
}

/** Point on the boundary of the L1 ball (diamond) or L2 ball (circle) of size `budget`, for s in [0, 1). */
function boundaryPoint(penalty: Penalty, budget: number, s: number): Vec2 {
  const theta = 2 * Math.PI * s
  if (penalty === 'l2') return { w1: budget * Math.cos(theta), w2: budget * Math.sin(theta) }
  const c = Math.cos(theta)
  const sn = Math.sin(theta)
  const scale = budget / (Math.abs(c) + Math.abs(sn))
  return { w1: c * scale, w2: sn * scale }
}

export function penaltySize(penalty: Penalty, w: Vec2): number {
  return penalty === 'l2' ? Math.hypot(w.w1, w.w2) : Math.abs(w.w1) + Math.abs(w.w2)
}

/** Outline of the allowed region (diamond for L1, circle for L2). */
export function budgetShape(penalty: Penalty, budget: number, steps = 240): Vec2[] {
  if (penalty === 'l1') {
    return [
      { w1: budget, w2: 0 },
      { w1: 0, w2: budget },
      { w1: -budget, w2: 0 },
      { w1: 0, w2: -budget },
      { w1: budget, w2: 0 },
    ]
  }
  return Array.from({ length: steps + 1 }, (_, i) => boundaryPoint('l2', budget, i / steps))
}

/**
 * Lowest-loss weights whose penalty size stays within the budget.
 * If the unconstrained best fits inside, that is the answer; otherwise the answer is on the boundary.
 * Found by a fine search along the boundary (exact enough for a picture, and it finds corners exactly).
 */
export function constrainedBest(penalty: Penalty, budget: number): Vec2 {
  if (penaltySize(penalty, BEST_WEIGHTS) <= budget) return BEST_WEIGHTS
  const candidates: Vec2[] = Array.from({ length: 7200 }, (_, i) => boundaryPoint(penalty, budget, i / 7200))
  if (penalty === 'l1') {
    candidates.push({ w1: budget, w2: 0 }, { w1: 0, w2: budget }, { w1: -budget, w2: 0 }, { w1: 0, w2: -budget })
  }
  return candidates.reduce((best, w) => (bowlLoss(w) < bowlLoss(best) ? w : best))
}
