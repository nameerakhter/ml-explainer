/**
 * Polynomial regression: linear regression on engineered features x, x², x³, …
 * Pure functions, no React.
 */

export type XYPoint = { x: number; y: number }

/** Maps raw x from [min, max] to [-1, 1]. Keeps powers of x small and the fit stable. */
export type Scaler = { min: number; max: number }

export function scaleX(x: number, scaler: Scaler) {
  const span = scaler.max - scaler.min
  if (span === 0) return 0
  return ((x - scaler.min) / span) * 2 - 1
}

/** One row of the design matrix: [1, t, t², …, t^degree]. */
export function polynomialFeatures(t: number, degree: number): number[] {
  const row = [1]
  for (let power = 1; power <= degree; power++) row.push(row[power - 1] * t)
  return row
}

/**
 * Least squares solve of X·w ≈ y with Householder QR.
 * QR is used instead of the normal equation because XᵀX gets badly conditioned for high degrees.
 */
export function leastSquares(X: number[][], y: number[]): number[] {
  const rows = X.length
  const cols = X[0]?.length ?? 0
  const A = X.map((row) => [...row])
  const b = [...y]

  for (let k = 0; k < Math.min(cols, rows); k++) {
    let norm = 0
    for (let i = k; i < rows; i++) norm += A[i][k] * A[i][k]
    norm = Math.sqrt(norm)
    if (norm < 1e-12) continue
    const alpha = A[k][k] > 0 ? -norm : norm
    const v = new Array<number>(rows).fill(0)
    v[k] = A[k][k] - alpha
    for (let i = k + 1; i < rows; i++) v[i] = A[i][k]
    let vNorm2 = 0
    for (let i = k; i < rows; i++) vNorm2 += v[i] * v[i]
    if (vNorm2 < 1e-24) continue

    for (let j = k; j < cols; j++) {
      let dot = 0
      for (let i = k; i < rows; i++) dot += v[i] * A[i][j]
      const factor = (2 * dot) / vNorm2
      for (let i = k; i < rows; i++) A[i][j] -= factor * v[i]
    }
    let dotB = 0
    for (let i = k; i < rows; i++) dotB += v[i] * b[i]
    const factorB = (2 * dotB) / vNorm2
    for (let i = k; i < rows; i++) b[i] -= factorB * v[i]
  }

  const w = new Array<number>(cols).fill(0)
  for (let k = Math.min(cols, rows) - 1; k >= 0; k--) {
    if (Math.abs(A[k][k]) < 1e-12) continue
    let sum = b[k]
    for (let j = k + 1; j < cols; j++) sum -= A[k][j] * w[j]
    w[k] = sum / A[k][k]
  }
  return w
}

export type PolynomialModel = {
  degree: number
  /** Weights for [1, t, t², …] where t is x scaled to [-1, 1]. */
  weights: number[]
  scaler: Scaler
}

export function fitPolynomial(
  points: XYPoint[],
  degree: number,
  scaler: Scaler,
): PolynomialModel {
  const X = points.map((p) => polynomialFeatures(scaleX(p.x, scaler), degree))
  const y = points.map((p) => p.y)
  return { degree, weights: leastSquares(X, y), scaler }
}

export function predictPolynomial(model: PolynomialModel, x: number) {
  const features = polynomialFeatures(scaleX(x, model.scaler), model.degree)
  return features.reduce((sum, value, index) => sum + value * model.weights[index], 0)
}

export function meanSquaredError(points: XYPoint[], predict: (x: number) => number) {
  if (points.length === 0) return 0
  return (
    points.reduce((sum, p) => sum + (predict(p.x) - p.y) ** 2, 0) / points.length
  )
}

export function meanAbsoluteError(points: XYPoint[], predict: (x: number) => number) {
  if (points.length === 0) return 0
  return points.reduce((sum, p) => sum + Math.abs(predict(p.x) - p.y), 0) / points.length
}
