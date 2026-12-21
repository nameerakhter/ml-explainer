import { createRng, gaussian } from '../random'

import type { LabeledPoint } from './types'

/** A ring of class 1 around a disc of class 0. Inputs in about [-1, 1]. */
export function makeCircles(count = 80, noise = 0.08, seed = 11): LabeledPoint[] {
  const rng = createRng(seed)
  const points: LabeledPoint[] = []
  for (let k = 0; k < count; k++) {
    const inner = k % 2 === 0
    const radius = inner ? rng() * 0.45 : 0.65 + rng() * 0.3
    const angle = rng() * Math.PI * 2
    points.push({
      x: radius * Math.cos(angle) + gaussian(rng) * noise,
      y: radius * Math.sin(angle) + gaussian(rng) * noise,
      label: inner ? 0 : 1,
    })
  }
  return points
}

/** Two interleaved spirals. Inputs in about [-1, 1]. */
export function makeSpiral(count = 120, noise = 0.05, turns = 1.5, seed = 17): LabeledPoint[] {
  const rng = createRng(seed)
  const points: LabeledPoint[] = []
  for (let k = 0; k < count; k++) {
    const label = (k % 2) as 0 | 1
    const t = (Math.floor(k / 2) / (count / 2)) * 0.9 + 0.1
    const angle = t * turns * Math.PI * 2 + label * Math.PI
    points.push({
      x: t * Math.cos(angle) * 0.95 + gaussian(rng) * noise,
      y: t * Math.sin(angle) * 0.95 + gaussian(rng) * noise,
      label,
    })
  }
  return points
}
