/**
 * Pure helpers for judging models on data they have not seen:
 * seeded randomness, splits, folds and error metrics. No React here.
 */

export type Rng = () => number

/** Small, fast seeded random number generator (mulberry32). Returns numbers in [0, 1). */
export function seededRandom(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normal sample (mean 0, standard deviation 1) via Box–Muller. */
export function gaussian(rng: Rng): number {
  const u = Math.max(rng(), 1e-12)
  const v = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** Fisher–Yates shuffle. Returns a new array. */
export function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i)
}

/** Split row indices 0..n-1 into a training part and a test part. */
export function trainTestSplit(n: number, testFraction: number, seed: number) {
  const order = shuffled(range(n), seededRandom(seed))
  const testCount = Math.min(n - 2, Math.max(1, Math.round(n * testFraction)))
  return {
    test: order.slice(0, testCount).sort((a, b) => a - b),
    train: order.slice(testCount).sort((a, b) => a - b),
  }
}

/**
 * Split row indices 0..n-1 into k folds of (almost) equal size.
 * With a seed the rows are shuffled first; without one they stay in order.
 */
export function kFolds(n: number, k: number, seed?: number): number[][] {
  const order = seed === undefined ? range(n) : shuffled(range(n), seededRandom(seed))
  const folds: number[][] = Array.from({ length: k }, () => [])
  order.forEach((row, i) => folds[i % k].push(row))
  return folds.map((fold) => fold.sort((a, b) => a - b))
}

export function meanOf(values: readonly number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

/** Population standard deviation. */
export function stdOf(values: readonly number[]): number {
  if (values.length === 0) return 0
  const m = meanOf(values)
  return Math.sqrt(meanOf(values.map((v) => (v - m) ** 2)))
}

export function meanSquaredError(actual: readonly number[], predicted: readonly number[]) {
  return meanOf(actual.map((y, i) => (y - predicted[i]) ** 2))
}

/** Root mean squared error: a "typical miss" in the same units as the target. */
export function rootMeanSquaredError(actual: readonly number[], predicted: readonly number[]) {
  return Math.sqrt(meanSquaredError(actual, predicted))
}

export type XY = { x: number; y: number }

/**
 * "Connect the dots" model: straight lines between neighbouring training points,
 * flat beyond the ends. It reproduces every training point exactly, so its
 * training error is zero. It is a pure memorizer.
 */
export function connectTheDots(train: readonly XY[]): (x: number) => number {
  const sorted = [...train].sort((a, b) => a.x - b.x)
  return (x: number) => {
    if (sorted.length === 0) return 0
    if (x <= sorted[0].x) return sorted[0].y
    const last = sorted[sorted.length - 1]
    if (x >= last.x) return last.y
    let hi = 1
    while (sorted[hi].x < x) hi++
    const a = sorted[hi - 1]
    const b = sorted[hi]
    const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x)
    return a.y + t * (b.y - a.y)
  }
}

/**
 * Stratified split: sort rows by `key`, cut them into consecutive groups, and draw the
 * test rows evenly from every group. Each range of the key (e.g. cold, mild, hot days)
 * then appears in both parts, so no split leaves the training set without a whole range.
 */
export function stratifiedSplit(keys: readonly number[], testFraction: number, seed: number) {
  const n = keys.length
  const rng = seededRandom(seed)
  const testCount = Math.min(n - 2, Math.max(1, Math.round(n * testFraction)))
  const order = range(n).sort((a, b) => keys[a] - keys[b])
  const test: number[] = []
  for (let g = 0; g < testCount; g++) {
    const start = Math.floor((g * n) / testCount)
    const end = Math.floor(((g + 1) * n) / testCount)
    test.push(order[start + Math.floor(rng() * (end - start))])
  }
  const isTest = new Set(test)
  return {
    test: test.sort((a, b) => a - b),
    train: range(n).filter((i) => !isTest.has(i)),
  }
}
