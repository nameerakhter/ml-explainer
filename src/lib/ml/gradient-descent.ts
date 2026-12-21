import { createRandom } from './seeded-random'
import { mseGradient, meanSquaredError, type XY } from './simple-line'

/**
 * Gradient descent helpers for the "Start here" track. Pure functions, no React.
 */

export type Curve1D = {
  f: (x: number) => number
  df: (x: number) => number
}

export type Step1D = { x: number; loss: number; slope: number }

/** Runs `steps` steps of x ← x − learningRate · f'(x). Stops early if the value blows up. */
export function descend1D(curve: Curve1D, start: number, learningRate: number, steps: number) {
  const path: Step1D[] = [{ x: start, loss: curve.f(start), slope: curve.df(start) }]
  let x = start
  for (let i = 0; i < steps; i++) {
    x = x - learningRate * curve.df(x)
    if (!Number.isFinite(x) || Math.abs(x) > 1e6) break
    path.push({ x, loss: curve.f(x), slope: curve.df(x) })
  }
  return path
}

/** The loss of a line as one knob (w or b) changes and the other stays fixed. */
export function lineLossCurve(
  points: XY[],
  knob: 'w' | 'b',
  fixed: number,
  reference = 0,
): Curve1D {
  if (knob === 'w') {
    return {
      f: (w) => meanSquaredError(points, w, fixed, reference),
      df: (w) => mseGradient(points, w, fixed, reference).dw,
    }
  }
  return {
    f: (b) => meanSquaredError(points, fixed, b, reference),
    df: (b) => mseGradient(points, fixed, b, reference).db,
  }
}

/**
 * A made-up bumpy loss with one deep valley (at w = 6) and two shallow ones
 * (near w ≈ 1.3 and w ≈ 10.7). Its curvature at the bottom is close to the
 * ice-cream loss, so the same learning rates behave in a similar way.
 */
export const BUMPY_CURVE: Curve1D = {
  f: (w) => 3 * (w - 6) ** 2 - 40 * Math.cos(1.2 * (w - 6)) + 40,
  df: (w) => 6 * (w - 6) + 48 * Math.sin(1.2 * (w - 6)),
}

export type Step2D = { w: number; b: number; loss: number; examplesSeen: number }

/** Full-batch gradient descent on a line's two knobs. */
export function descendLine(
  points: XY[],
  start: { w: number; b: number },
  learningRate: number,
  steps: number,
  reference = 0,
) {
  return descendLineMiniBatch(points, start, learningRate, steps, points.length, 0, reference)
}

/**
 * Mini-batch gradient descent on a line's two knobs.
 * Each step uses `batchSize` examples. The data is shuffled once per pass (epoch).
 * `loss` in the path is always the loss on the full data, so paths are comparable.
 */
export function descendLineMiniBatch(
  points: XY[],
  start: { w: number; b: number },
  learningRate: number,
  steps: number,
  batchSize: number,
  seed: number,
  reference = 0,
) {
  const random = createRandom(seed)
  const size = Math.max(1, Math.min(batchSize, points.length))
  let order = size >= points.length ? points : random.shuffle(points)
  let cursor = 0
  let { w, b } = start
  let examplesSeen = 0
  const path: Step2D[] = [{ w, b, loss: meanSquaredError(points, w, b, reference), examplesSeen }]

  for (let i = 0; i < steps; i++) {
    if (cursor + size > order.length) {
      order = size >= points.length ? points : random.shuffle(points)
      cursor = 0
    }
    const batch = order.slice(cursor, cursor + size)
    cursor += size
    const gradient = mseGradient(batch, w, b, reference)
    w -= learningRate * gradient.dw
    b -= learningRate * gradient.db
    examplesSeen += batch.length
    if (!Number.isFinite(w) || !Number.isFinite(b) || Math.abs(w) + Math.abs(b) > 1e6) break
    path.push({ w, b, loss: meanSquaredError(points, w, b, reference), examplesSeen })
  }
  return path
}

export type DescentBehavior = 'too-small' | 'just-right' | 'zigzag' | 'diverging'

/**
 * Describes how a 1D descent behaves for a bowl with curvature `curvature`
 * (the second derivative). For a bowl, each step multiplies the distance to the
 * bottom by (1 − learningRate × curvature).
 */
export function describeLearningRate(learningRate: number, curvature: number): DescentBehavior {
  const factor = 1 - learningRate * curvature
  if (Math.abs(factor) >= 1) return 'diverging'
  if (factor < -0.3) return 'zigzag'
  if (factor > 0.85) return 'too-small'
  return 'just-right'
}
