import { createRng, gaussian } from '../random'

import type { LabeledPoint } from './types'

/**
 * Perceptron running example: is a mango ripe?
 * x = softness (0 = rock hard, 1 = very soft), y = sweetness (0 = sour, 1 = very sweet).
 * label 1 = ripe. Linearly separable, with a small gap. Seeded, so it is the same every visit.
 */
function makeFruit(): LabeledPoint[] {
  const rng = createRng(42)
  const points: LabeledPoint[] = []
  const clamp = (v: number) => Math.min(0.97, Math.max(0.03, v))
  while (points.length < 24) {
    const ripe = points.length % 2 === 0
    const x = clamp((ripe ? 0.68 : 0.3) + gaussian(rng) * 0.13)
    const y = clamp((ripe ? 0.66 : 0.32) + gaussian(rng) * 0.13)
    // Keep a clear gap around the line x + y = 1 so a perfect split exists.
    const margin = x + y - 1
    if (ripe && margin < 0.08) continue
    if (!ripe && margin > -0.08) continue
    points.push({ x, y, label: ripe ? 1 : 0 })
  }
  return points
}

export const FRUIT_DATA: LabeledPoint[] = makeFruit()
