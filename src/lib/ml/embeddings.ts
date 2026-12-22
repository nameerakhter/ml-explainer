/** Small vector math for the embeddings lesson. Pure functions; works for any number of dimensions. */

export type Vector = readonly number[]

export function dot(a: Vector, b: Vector) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0)
}

export function length(a: Vector) {
  return Math.sqrt(dot(a, a))
}

/** Cosine of the angle between two vectors: 1 same direction, 0 at right angles, −1 opposite. */
export function cosineSimilarity(a: Vector, b: Vector) {
  const scale = length(a) * length(b)
  // A zero vector has no direction. Call it unrelated to everything.
  if (scale === 0) return 0
  return Math.min(1, Math.max(-1, dot(a, b) / scale))
}

/** The `k` items most similar to `target`, best first. Words in `exclude` are skipped. */
export function nearestNeighbors<T extends { word: string; vector: Vector }>(
  target: Vector,
  items: readonly T[],
  k: number,
  exclude: readonly string[] = [],
) {
  return items
    .filter((item) => !exclude.includes(item.word))
    .map((item) => ({
      ...item,
      similarity: cosineSimilarity(target, item.vector),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, k)
}

/** `a − b + c`, element by element. */
export function analogyVector(a: Vector, b: Vector, c: Vector) {
  return a.map((value, i) => value - b[i] + c[i])
}

/** A row of zeros with a single 1 at `index`. */
export function oneHot(index: number, size: number) {
  return Array.from({ length: size }, (_, i) => (i === index ? 1 : 0))
}

/** Row vector × matrix. With a one-hot row this returns one row of the matrix. */
export function rowTimesMatrix(row: Vector, matrix: readonly Vector[]) {
  return matrix[0].map((_, col) =>
    row.reduce((sum, value, i) => sum + value * matrix[i][col], 0),
  )
}
