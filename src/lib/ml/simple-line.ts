/**
 * A one-input straight-line model, measured from a reference input:
 *   prediction = b + w × (x − reference)
 * With reference = 0 this is the textbook y = w·x + b.
 * Pure functions only, used by the "Start here" lessons.
 */

export type XY = { x: number; y: number }

export function predictLine(x: number, w: number, b: number, reference = 0) {
  return b + w * (x - reference)
}

/** prediction − actual, for each point. Positive = the model guessed too high. */
export function lineErrors(points: XY[], w: number, b: number, reference = 0) {
  return points.map((point) => predictLine(point.x, w, b, reference) - point.y)
}

export function meanSquaredError(points: XY[], w: number, b: number, reference = 0) {
  if (points.length === 0) return 0
  const errors = lineErrors(points, w, b, reference)
  return errors.reduce((sum, error) => sum + error * error, 0) / points.length
}

export function meanAbsoluteError(points: XY[], w: number, b: number, reference = 0) {
  if (points.length === 0) return 0
  const errors = lineErrors(points, w, b, reference)
  return errors.reduce((sum, error) => sum + Math.abs(error), 0) / points.length
}

/**
 * Slopes of the mean squared error with respect to each knob:
 *   dL/dw = (2/n) Σ error · (x − reference)
 *   dL/db = (2/n) Σ error
 */
export function mseGradient(points: XY[], w: number, b: number, reference = 0) {
  if (points.length === 0) return { dw: 0, db: 0 }
  let dw = 0
  let db = 0
  for (const point of points) {
    const error = predictLine(point.x, w, b, reference) - point.y
    dw += error * (point.x - reference)
    db += error
  }
  const scale = 2 / points.length
  return { dw: dw * scale, db: db * scale }
}

/** The best line by least squares (lowest mean squared error). */
export function fitLine(points: XY[], reference = 0) {
  const n = points.length
  if (n === 0) return { w: 0, b: 0 }
  const meanX = points.reduce((sum, point) => sum + point.x, 0) / n
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / n
  let covariance = 0
  let varianceX = 0
  for (const point of points) {
    covariance += (point.x - meanX) * (point.y - meanY)
    varianceX += (point.x - meanX) ** 2
  }
  const w = varianceX === 0 ? 0 : covariance / varianceX
  return { w, b: meanY + w * (reference - meanX) }
}

/** Pearson correlation between two lists, from −1 to 1. Returns 0 if a list is constant. */
export function correlation(xs: number[], ys: number[]) {
  const n = Math.min(xs.length, ys.length)
  if (n === 0) return 0
  const meanX = xs.reduce((sum, x) => sum + x, 0) / n
  const meanY = ys.reduce((sum, y) => sum + y, 0) / n
  let covariance = 0
  let varianceX = 0
  let varianceY = 0
  for (let i = 0; i < n; i++) {
    covariance += (xs[i] - meanX) * (ys[i] - meanY)
    varianceX += (xs[i] - meanX) ** 2
    varianceY += (ys[i] - meanY) ** 2
  }
  if (varianceX === 0 || varianceY === 0) return 0
  return covariance / Math.sqrt(varianceX * varianceY)
}
