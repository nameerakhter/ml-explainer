/**
 * Feature-scaling lesson: the same ice-cream data, with two inputs on very different scales
 * (temperature in °C and beach visitors in thousands). Pure functions, no React.
 */
import { gaussian, meanOf, seededRandom, stdOf } from './evaluation'

export type ScalingDay = {
  /** Noon temperature in °C. */
  temp: number
  /** Beach visitors, in thousands. */
  visitors: number
  /** Cups sold. */
  sales: number
}

export const SCALING_DAY_COUNT = 60

/** 60 days. Sales grow with temperature and with visitors. */
export function makeScalingDays(): ScalingDay[] {
  const rng = seededRandom(8)
  return Array.from({ length: SCALING_DAY_COUNT }, () => {
    const temp = 10 + rng() * 28
    const visitors = Math.max(0.2, Math.min(4, 1.8 + 0.02 * (temp - 24) + 0.65 * gaussian(rng)))
    const sales = 150 + 5 * (temp - 24) + 50 * (visitors - 1.8) + 22 * gaussian(rng)
    return {
      temp: Math.round(temp * 10) / 10,
      visitors: Math.round(visitors * 100) / 100,
      sales: Math.round(sales),
    }
  })
}

export const SCALING_DAYS = makeScalingDays()

export type FeatureName = 'temp' | 'visitors'
export const FEATURES: FeatureName[] = ['temp', 'visitors']
export const FEATURE_LABEL: Record<FeatureName, string> = {
  temp: 'Temperature (°C)',
  visitors: 'Visitors (thousands)',
}

export type ScalingMethod = 'raw' | 'minmax' | 'standard'

/** Numbers a scaler learns from the training days. */
export type ScalerFit = { mean: number; std: number; min: number; max: number }

export function fitScaler(values: readonly number[]): ScalerFit {
  return { mean: meanOf(values), std: stdOf(values), min: Math.min(...values), max: Math.max(...values) }
}

export function applyScaler(value: number, fit: ScalerFit, method: ScalingMethod): number {
  if (method === 'standard') return (value - fit.mean) / fit.std
  if (method === 'minmax') return (value - fit.min) / (fit.max - fit.min)
  return value
}

// ---------------------------------------------------------------------------
// Gradient descent on the two weights. Features and sales are centered (mean 0), so there is
// no intercept and the loss is a bowl in just two numbers (w1, w2).

export type Vec = [number, number]
export type Space = 'raw' | 'scaled'

type Bowl = {
  /** Hessian of the loss: [[a, b], [b, c]]. */
  hessian: [number, number, number]
  /** The best weights in this space. */
  best: Vec
  /** Loss at the best weights. */
  minLoss: number
}

function centered() {
  const cols = FEATURES.map((f) => SCALING_DAYS.map((d) => d[f]))
  const means = cols.map(meanOf)
  const stds = cols.map(stdOf)
  const y = SCALING_DAYS.map((d) => d.sales)
  const yMean = meanOf(y)
  return { cols, means, stds, yc: y.map((v) => v - yMean) }
}

/** Build the loss bowl L(w) = (1/2n) Σ (y − w·x)² for raw or standardized features. */
function buildBowl(space: Space): Bowl {
  const { cols, means, stds, yc } = centered()
  const x = cols.map((col, j) => col.map((v) => (v - means[j]) / (space === 'scaled' ? stds[j] : 1)))
  const a = meanOf(x[0].map((v) => v * v))
  const b = meanOf(x[0].map((v, i) => v * x[1][i]))
  const c = meanOf(x[1].map((v) => v * v))
  const g1 = meanOf(x[0].map((v, i) => v * yc[i]))
  const g2 = meanOf(x[1].map((v, i) => v * yc[i]))
  const det = a * c - b * b
  const best: Vec = [(c * g1 - b * g2) / det, (a * g2 - b * g1) / det]
  const yy = meanOf(yc.map((v) => v * v))
  const minLoss = 0.5 * (yy - best[0] * g1 - best[1] * g2)
  return { hessian: [a, b, c], best, minLoss }
}

export const BOWLS: Record<Space, Bowl> = { raw: buildBowl('raw'), scaled: buildBowl('scaled') }

/** Loss at weights w in a space. */
export function lossAt(space: Space, w: Vec): number {
  const { hessian: [a, b, c], best, minLoss } = BOWLS[space]
  const d1 = w[0] - best[0]
  const d2 = w[1] - best[1]
  return minLoss + 0.5 * (a * d1 * d1 + 2 * b * d1 * d2 + c * d2 * d2)
}

/** Eigenvalues (largest, smallest) of the 2×2 Hessian. */
export function eigenvalues(space: Space): [number, number] {
  const { hessian: [a, b, c] } = BOWLS[space]
  const mid = (a + c) / 2
  const r = Math.hypot((a - c) / 2, b)
  return [mid + r, mid - r]
}

/** Condition number: how stretched the bowl is. 1 is a round bowl. */
export function conditionNumber(space: Space): number {
  const [big, small] = eigenvalues(space)
  return big / small
}

export const DESCENT_STEPS = 200

export type Descent = { path: Vec[]; remaining: number[]; learningRate: number }

/**
 * Gradient descent from (0, 0). The learning rate is `share` × the largest learning rate that
 * does not blow up on this bowl (2 ÷ largest eigenvalue). `remaining` is how much of the starting
 * excess loss is left after each step (1 = none removed, 0 = at the best weights).
 */
export function descend(space: Space, share: number, steps = DESCENT_STEPS): Descent {
  const { hessian: [a, b, c], best } = BOWLS[space]
  const learningRate = (share * 2) / eigenvalues(space)[0]
  let w: Vec = [0, 0]
  const path: Vec[] = [w]
  const start = lossAt(space, w) - BOWLS[space].minLoss
  const remaining = [1]
  for (let i = 0; i < steps; i++) {
    const g1 = a * (w[0] - best[0]) + b * (w[1] - best[1])
    const g2 = b * (w[0] - best[0]) + c * (w[1] - best[1])
    w = [w[0] - learningRate * g1, w[1] - learningRate * g2]
    path.push(w)
    remaining.push((lossAt(space, w) - BOWLS[space].minLoss) / start)
  }
  return { path, remaining, learningRate }
}

/** Points of the contour where the loss is `excess` above its minimum. */
export function contourPoints(space: Space, excess: number, samples = 90): Vec[] {
  const { hessian: [a, b, c], best } = BOWLS[space]
  const mid = (a + c) / 2
  const r = Math.hypot((a - c) / 2, b)
  const lambdas = [mid + r, mid - r]
  const angle = 0.5 * Math.atan2(2 * b, a - c)
  const vecs: Vec[] = [
    [Math.cos(angle), Math.sin(angle)],
    [-Math.sin(angle), Math.cos(angle)],
  ]
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = (2 * Math.PI * i) / samples
    const p0 = Math.sqrt((2 * excess) / lambdas[0]) * Math.cos(t)
    const p1 = Math.sqrt((2 * excess) / lambdas[1]) * Math.sin(t)
    return [best[0] + p0 * vecs[0][0] + p1 * vecs[1][0], best[1] + p0 * vecs[0][1] + p1 * vecs[1][1]] as Vec
  })
}
