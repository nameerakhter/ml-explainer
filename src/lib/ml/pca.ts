/**
 * Principal component analysis for small dense data. Pure functions, no React.
 * Rows are samples, columns are features.
 */

export type Matrix = number[][]

export function columnMeans(data: Matrix): number[] {
  const d = data[0]?.length ?? 0
  const means = new Array<number>(d).fill(0)
  for (const row of data) row.forEach((v, j) => (means[j] += v))
  return means.map((sum) => sum / Math.max(data.length, 1))
}

export function columnStds(data: Matrix): number[] {
  const means = columnMeans(data)
  const d = means.length
  const sums = new Array<number>(d).fill(0)
  for (const row of data) row.forEach((v, j) => (sums[j] += (v - means[j]) ** 2))
  return sums.map((sum) => Math.sqrt(sum / Math.max(data.length - 1, 1)))
}

/** Subtract the mean of each column. */
export function center(data: Matrix): Matrix {
  const means = columnMeans(data)
  return data.map((row) => row.map((v, j) => v - means[j]))
}

/** Center each column and divide by its standard deviation (z-scores). */
export function standardize(data: Matrix): Matrix {
  const means = columnMeans(data)
  const stds = columnStds(data)
  return data.map((row) =>
    row.map((v, j) => (stds[j] === 0 ? 0 : (v - means[j]) / stds[j])),
  )
}

/** Sample covariance matrix (divides by n − 1). */
export function covariance(data: Matrix): Matrix {
  const centered = center(data)
  const d = centered[0]?.length ?? 0
  const n = centered.length
  const cov = Array.from({ length: d }, () => new Array<number>(d).fill(0))
  for (const row of centered) {
    for (let i = 0; i < d; i++) {
      for (let j = i; j < d; j++) cov[i][j] += row[i] * row[j]
    }
  }
  for (let i = 0; i < d; i++) {
    for (let j = i; j < d; j++) {
      cov[i][j] /= Math.max(n - 1, 1)
      cov[j][i] = cov[i][j]
    }
  }
  return cov
}

export type Eigen = { values: number[]; vectors: number[][] }

/**
 * Eigen-decomposition of a symmetric matrix with the cyclic Jacobi method.
 * Returns eigenvalues sorted from largest to smallest and unit eigenvectors
 * (vectors[k] belongs to values[k]). Each vector's sign is fixed so its
 * largest-magnitude entry is positive, so the output is deterministic.
 */
export function symmetricEigen(matrix: Matrix, maxSweeps = 100): Eigen {
  const n = matrix.length
  const a = matrix.map((row) => [...row])
  const v: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )

  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let off = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) off += a[p][q] ** 2
    }
    if (off < 1e-20) break

    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q])
        const t =
          Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const akp = a[k][p]
          const akq = a[k][q]
          a[k][p] = c * akp - s * akq
          a[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p][k]
          const aqk = a[q][k]
          a[p][k] = c * apk - s * aqk
          a[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k][p]
          const vkq = v[k][q]
          v[k][p] = c * vkp - s * vkq
          v[k][q] = s * vkp + c * vkq
        }
      }
    }
  }

  const pairs = Array.from({ length: n }, (_, k) => {
    const vector = v.map((row) => row[k])
    const largest = vector.reduce(
      (best, x) => (Math.abs(x) > Math.abs(best) ? x : best),
      0,
    )
    const sign = largest < 0 ? -1 : 1
    return { value: a[k][k], vector: vector.map((x) => x * sign) }
  }).sort((x, y) => y.value - x.value)

  return {
    values: pairs.map((pair) => pair.value),
    vectors: pairs.map((pair) => pair.vector),
  }
}

export type PcaResult = {
  mean: number[]
  /** Principal directions, unit length, largest variance first. */
  components: number[][]
  /** Variance along each component (eigenvalues of the covariance matrix). */
  variances: number[]
  /** Share of total variance per component, sums to 1. */
  explainedRatio: number[]
}

export function pca(data: Matrix): PcaResult {
  const { values, vectors } = symmetricEigen(covariance(data))
  const clipped = values.map((value) => Math.max(value, 0))
  const total = clipped.reduce((a, b) => a + b, 0)
  return {
    mean: columnMeans(data),
    components: vectors,
    variances: clipped,
    explainedRatio: clipped.map((value) => (total === 0 ? 0 : value / total)),
  }
}

export function dot(a: number[], b: number[]) {
  return a.reduce((sum, x, i) => sum + x * b[i], 0)
}

/** Unit vector in 2D at `angle` radians from the x-axis. */
export function unitVector(angle: number): [number, number] {
  return [Math.cos(angle), Math.sin(angle)]
}

/**
 * Variance of the data after projecting it onto the unit direction `u`.
 * Equals uᵀ C u for covariance matrix C.
 */
export function varianceAlong(data: Matrix, u: number[]): number {
  const cov = covariance(data)
  return dot(u, cov.map((row) => dot(row, u)))
}

/** Sum of variances of all features (the trace of the covariance matrix). */
export function totalVariance(data: Matrix): number {
  return covariance(data).reduce((sum, row, i) => sum + row[i], 0)
}

/** Coordinates of each centered row along the given unit directions. */
export function project(data: Matrix, mean: number[], directions: number[][]) {
  return data.map((row) => {
    const centered = row.map((v, j) => v - mean[j])
    return directions.map((u) => dot(centered, u))
  })
}

/** Map projected scores back into the original feature space. */
export function reconstruct(
  scores: number[][],
  mean: number[],
  directions: number[][],
): Matrix {
  return scores.map((score) =>
    mean.map((m, j) =>
      directions.reduce((sum, u, k) => sum + score[k] * u[j], m),
    ),
  )
}
