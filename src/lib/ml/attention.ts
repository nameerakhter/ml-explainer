/** Scaled dot-product attention for one query. Pure functions, small vectors. */

export function dot(a: number[], b: number[]): number {
  return a.reduce((sum, value, i) => sum + value * b[i], 0)
}

/** Turns scores into shares that add up to 1. A lower temperature gives sharper shares. */
export function softmax(scores: number[], temperature = 1): number[] {
  const scaled = scores.map((s) => s / temperature)
  // Subtracting the largest score does not change the result and avoids overflow.
  const max = Math.max(...scaled)
  const exps = scaled.map((s) => Math.exp(s - max))
  const total = exps.reduce((sum, e) => sum + e, 0)
  return exps.map((e) => e / total)
}

export function weightedSum(weights: number[], vectors: number[][]): number[] {
  return vectors[0].map((_, d) =>
    vectors.reduce((sum, vector, i) => sum + weights[i] * vector[d], 0),
  )
}

/**
 * Attention(q, K, V): dot the query with every key, divide by √d (d = key length),
 * softmax, then take the weighted sum of the values.
 */
export function attention(query: number[], keys: number[][], values: number[][]) {
  const scores = keys.map((key) => dot(query, key))
  const scale = Math.sqrt(query.length)
  const scaledScores = scores.map((s) => s / scale)
  const weights = softmax(scores, scale)
  return { scores, scale, scaledScores, weights, output: weightedSum(weights, values) }
}

/** Largest error of the running example against hand-computed numbers (dev check). */
export function attentionSanityError(): number {
  const { weights, output } = attention(
    [2, 0.5],
    [
      [2, 0],
      [0, 2],
      [1, 1],
    ],
    [
      [1, 0],
      [0, 1],
      [0.5, 0.5],
    ],
  )
  const expected = [0.682, 0.082, 0.236, 0.8, 0.2]
  // Expected values are rounded to 3 decimals, so compare with that tolerance removed.
  return Math.max(
    0,
    ...[...weights, ...output].map((value, i) => Math.abs(value - expected[i]) - 0.0006),
  )
}
