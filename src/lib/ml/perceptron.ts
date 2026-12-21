/** The classic perceptron: a weighted sum and a step. Pure functions for the perceptron lesson. */

import type { LabeledPoint } from './datasets/types'

export type PerceptronParams = { w1: number; w2: number; b: number }

export function weightedSum(p: PerceptronParams, x1: number, x2: number) {
  return p.w1 * x1 + p.w2 * x2 + p.b
}

/** Step activation: 1 when the weighted sum is at least 0. */
export function perceptronOutput(p: PerceptronParams, x1: number, x2: number): 0 | 1 {
  return weightedSum(p, x1, x2) >= 0 ? 1 : 0
}

export function countMistakes(p: PerceptronParams, data: LabeledPoint[]) {
  let mistakes = 0
  for (const point of data) if (perceptronOutput(p, point.x, point.y) !== point.label) mistakes++
  return mistakes
}

/**
 * Perceptron learning rule for one example:
 * w ← w + η·(y − ŷ)·x,  b ← b + η·(y − ŷ).
 * Nothing changes when the prediction is already right.
 */
export function perceptronUpdate(p: PerceptronParams, point: LabeledPoint, learningRate: number): PerceptronParams {
  const error = point.label - perceptronOutput(p, point.x, point.y)
  if (error === 0) return p
  return {
    w1: p.w1 + learningRate * error * point.x,
    w2: p.w2 + learningRate * error * point.y,
    b: p.b + learningRate * error,
  }
}

/** Run full passes (epochs) of the rule. Returns the final knobs and the mistakes made in each pass. */
export function trainPerceptron(start: PerceptronParams, data: LabeledPoint[], learningRate: number, epochs: number) {
  let params = start
  const mistakesPerEpoch: number[] = []
  for (let epoch = 0; epoch < epochs; epoch++) {
    let mistakes = 0
    for (const point of data) {
      const next = perceptronUpdate(params, point, learningRate)
      if (next !== params) mistakes++
      params = next
    }
    mistakesPerEpoch.push(mistakes)
    if (mistakes === 0) break
  }
  return { params, mistakesPerEpoch }
}

/**
 * The part of the rectangle where the neuron outputs 1 (w·x + b ≥ 0), as polygon corners.
 * Sutherland–Hodgman clipping of the rectangle against one half-plane.
 */
export function positiveRegion(
  p: PerceptronParams,
  xDomain: [number, number],
  yDomain: [number, number],
): [number, number][] {
  const corners: [number, number][] = [
    [xDomain[0], yDomain[0]],
    [xDomain[1], yDomain[0]],
    [xDomain[1], yDomain[1]],
    [xDomain[0], yDomain[1]],
  ]
  const result: [number, number][] = []
  for (let k = 0; k < corners.length; k++) {
    const a = corners[k]
    const c = corners[(k + 1) % corners.length]
    const za = weightedSum(p, a[0], a[1])
    const zc = weightedSum(p, c[0], c[1])
    if (za >= 0) result.push(a)
    if ((za >= 0) !== (zc >= 0)) {
      const t = za / (za - zc)
      result.push([a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])])
    }
  }
  return result
}

/** The two ends of the boundary line w·x + b = 0 inside the rectangle, or null if it misses. */
export function boundarySegment(
  p: PerceptronParams,
  xDomain: [number, number],
  yDomain: [number, number],
): [[number, number], [number, number]] | null {
  const hits: [number, number][] = []
  if (Math.abs(p.w2) > 1e-9) {
    for (const x of xDomain) {
      const y = -(p.w1 * x + p.b) / p.w2
      if (y >= yDomain[0] - 1e-9 && y <= yDomain[1] + 1e-9) hits.push([x, y])
    }
  }
  if (Math.abs(p.w1) > 1e-9) {
    for (const y of yDomain) {
      const x = -(p.w2 * y + p.b) / p.w1
      if (x >= xDomain[0] - 1e-9 && x <= xDomain[1] + 1e-9) hits.push([x, y])
    }
  }
  if (hits.length < 2) return null
  let best: [[number, number], [number, number]] = [hits[0], hits[1]]
  let bestDistance = -1
  for (let i = 0; i < hits.length; i++) {
    for (let j = i + 1; j < hits.length; j++) {
      const d = (hits[i][0] - hits[j][0]) ** 2 + (hits[i][1] - hits[j][1]) ** 2
      if (d > bestDistance) {
        bestDistance = d
        best = [hits[i], hits[j]]
      }
    }
  }
  return best
}
