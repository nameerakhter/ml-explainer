import { createRng, gaussian } from '../random'

import type { LabeledPoint } from './types'

/** The four corners of XOR: output 1 when exactly one input is on. */
export const XOR_CORNERS: LabeledPoint[] = [
  { x: 0, y: 0, label: 0 },
  { x: 0, y: 1, label: 1 },
  { x: 1, y: 0, label: 1 },
  { x: 1, y: 1, label: 0 },
]

/** Noisy clouds around the four XOR corners, centred on 0 (inputs in about [-1, 1]). */
export function makeXorCloud(perCorner = 10, noise = 0.18, seed = 5): LabeledPoint[] {
  const rng = createRng(seed)
  const points: LabeledPoint[] = []
  for (const corner of XOR_CORNERS) {
    for (let k = 0; k < perCorner; k++) {
      points.push({
        x: corner.x * 2 - 1 + gaussian(rng) * noise,
        y: corner.y * 2 - 1 + gaussian(rng) * noise,
        label: corner.label,
      })
    }
  }
  return points
}
