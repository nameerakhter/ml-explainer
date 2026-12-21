/**
 * Helpers for mini-batch gradient descent on the one-feature line model
 * `prediction = b + w × (x − reference)`.
 */
import { createRandom } from './seeded-random'
import { mseGradient, type XY } from './simple-line'

/** Draw `size` different examples at random. The same seed gives the same batch. */
export function sampleBatch(points: XY[], size: number, seed: number) {
  const random = createRandom(seed)
  return random.shuffle(points).slice(0, Math.max(1, Math.min(size, points.length)))
}

/** The slope of the MSE with respect to w, measured on one random batch. */
export function batchSlope(points: XY[], at: { w: number; b: number }, size: number, seed: number, reference = 0) {
  const batch = sampleBatch(points, size, seed)
  return { batch, slope: mseGradient(batch, at.w, at.b, reference) }
}

/**
 * MSE of the line for any (w, b) from five averages, so a contour map can ask
 * for thousands of (w, b) pairs without looping over every example each time.
 */
export function lineLossSurface(points: XY[], reference = 0) {
  const n = points.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (const p of points) {
    const x = p.x - reference
    sx += x
    sy += p.y
    sxx += x * x
    sxy += x * p.y
    syy += p.y * p.y
  }
  ;[sx, sy, sxx, sxy, syy] = [sx / n, sy / n, sxx / n, sxy / n, syy / n]
  return (w: number, b: number) => b * b + w * w * sxx + syy + 2 * b * w * sx - 2 * b * sy - 2 * w * sxy
}
