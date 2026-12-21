/**
 * Least-squares polynomial fitting for the generalization track.
 * Inputs should already be scaled to roughly [-1, 1] so high degrees stay stable.
 *
 * Kept separate from the polynomial-regression lesson on purpose (parallel work);
 * merge into one helper later if both exist.
 */

/** [1, u, u², …, u^degree] */
export function polynomialRow(u: number, degree: number): number[] {
  const row = [1]
  for (let p = 1; p <= degree; p++) row.push(row[p - 1] * u)
  return row
}

export function evaluatePolynomial(coefficients: readonly number[], u: number): number {
  let result = 0
  for (let p = coefficients.length - 1; p >= 0; p--) result = result * u + coefficients[p]
  return result
}

/**
 * Solve min ||X w - y||² + Σ penalty_j · w_j² with Householder QR on the augmented system
 * [X; diag(√penalty)] w ≈ [y; 0]. Stable even when columns are nearly dependent.
 */
export function solveLeastSquares(
  X: readonly (readonly number[])[],
  y: readonly number[],
  penalty: readonly number[] = [],
): number[] {
  const p = X[0]?.length ?? 0
  const A: number[][] = X.map((row) => [...row])
  const b: number[] = [...y]
  for (let j = 0; j < p; j++) {
    const lambda = penalty[j] ?? 0
    if (lambda > 0) {
      const row = new Array<number>(p).fill(0)
      row[j] = Math.sqrt(lambda)
      A.push(row)
      b.push(0)
    }
  }
  // Tiny ridge keeps the system solvable when there are fewer rows than columns.
  for (let j = 0; j < p; j++) {
    const row = new Array<number>(p).fill(0)
    row[j] = 1e-9
    A.push(row)
    b.push(0)
  }

  const m = A.length
  for (let k = 0; k < p; k++) {
    let norm = 0
    for (let i = k; i < m; i++) norm += A[i][k] ** 2
    norm = Math.sqrt(norm)
    if (norm === 0) continue
    const alpha = A[k][k] > 0 ? -norm : norm
    const v = new Array<number>(m).fill(0)
    v[k] = A[k][k] - alpha
    for (let i = k + 1; i < m; i++) v[i] = A[i][k]
    let vNorm2 = 0
    for (let i = k; i < m; i++) vNorm2 += v[i] ** 2
    if (vNorm2 === 0) continue
    for (let j = k; j < p; j++) {
      let dot = 0
      for (let i = k; i < m; i++) dot += v[i] * A[i][j]
      const f = (2 * dot) / vNorm2
      for (let i = k; i < m; i++) A[i][j] -= f * v[i]
    }
    let dot = 0
    for (let i = k; i < m; i++) dot += v[i] * b[i]
    const f = (2 * dot) / vNorm2
    for (let i = k; i < m; i++) b[i] -= f * v[i]
  }

  const w = new Array<number>(p).fill(0)
  for (let k = p - 1; k >= 0; k--) {
    let sum = b[k]
    for (let j = k + 1; j < p; j++) sum -= A[k][j] * w[j]
    w[k] = A[k][k] === 0 ? 0 : sum / A[k][k]
  }
  return w
}

export type UnitPoint = { u: number; y: number }

/** Ordinary least-squares polynomial of the given degree. Returns coefficients for 1, u, u², … */
export function fitPolynomial(points: readonly UnitPoint[], degree: number): number[] {
  const X = points.map((point) => polynomialRow(point.u, degree))
  return solveLeastSquares(
    X,
    points.map((point) => point.y),
  )
}
