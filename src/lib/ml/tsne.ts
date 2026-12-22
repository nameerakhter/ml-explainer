/**
 * Exact t-SNE (van der Maaten & Hinton, 2008) for small data, plus the
 * nearest-neighbour helpers and the toy "songs" dataset used by the lesson.
 * Pure functions, no React. Cost per step grows with n², fine for n ≈ 120.
 */
import type { Matrix } from './pca'
import { createRandom } from './seeded-random'

export function squaredDistance(a: readonly number[], b: readonly number[]) {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2
  return sum
}

/**
 * For each point, the probability of picking every other point as its neighbour.
 * The bell-curve width of each point is found by binary search so that the
 * perplexity (2 to the power of the entropy) equals the target.
 */
export function conditionalProbabilities(data: Matrix, perplexity: number): Matrix {
  const target = Math.log(perplexity)
  return data.map((row, i) => {
    const d = data.map((other) => squaredDistance(row, other))
    // Subtract the nearest distance so exp() never underflows to all zeros.
    const nearest = Math.min(...d.filter((_, j) => j !== i))
    const p = new Array<number>(data.length).fill(0)
    let beta = 1 // beta = 1 / (2 sigma²)
    let low = 0
    let high = Infinity
    for (let attempt = 0; attempt < 100; attempt++) {
      let sum = 0
      let weighted = 0
      for (let j = 0; j < d.length; j++) {
        p[j] = j === i ? 0 : Math.exp(-(d[j] - nearest) * beta)
        sum += p[j]
        weighted += p[j] * (d[j] - nearest)
      }
      const entropy = Math.log(sum) + (beta * weighted) / sum
      for (let j = 0; j < p.length; j++) p[j] /= sum
      if (Math.abs(entropy - target) < 1e-5) break
      if (entropy > target) {
        low = beta
        beta = high === Infinity ? beta * 2 : (beta + high) / 2
      } else {
        high = beta
        beta = (low + beta) / 2
      }
    }
    return p
  })
}

/** Symmetric joint probabilities: (p(j|i) + p(i|j)) / 2n. They sum to 1. */
export function jointProbabilities(data: Matrix, perplexity: number): Matrix {
  const conditional = conditionalProbabilities(data, perplexity)
  const n = data.length
  return conditional.map((row, i) => row.map((v, j) => (v + conditional[j][i]) / (2 * n)))
}

export type TsneState = {
  p: Matrix
  y: [number, number][]
  velocity: [number, number][]
  gains: [number, number][]
  iteration: number
}

export const TSNE_ITERATIONS = 500
/** Steps that multiply P by `EXAGGERATION`, so groups form before they spread out. */
export const EXAGGERATION_STEPS = 100
const EXAGGERATION = 4
const LEARNING_RATE = 50

export function createTsne(data: Matrix, perplexity: number, seed: number): TsneState {
  const rng = createRandom(seed)
  return {
    p: jointProbabilities(data, perplexity),
    y: data.map(() => [rng.normal(0, 1e-2), rng.normal(0, 1e-2)]),
    velocity: data.map(() => [0, 0]),
    gains: data.map(() => [1, 1]),
    iteration: 0,
  }
}

/** Student-t weights 1 / (1 + distance²) between all map points, and their total. */
function mapWeights(y: readonly [number, number][]) {
  const n = y.length
  const w = new Float64Array(n * n)
  let total = 0
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const v = 1 / (1 + (y[i][0] - y[j][0]) ** 2 + (y[i][1] - y[j][1]) ** 2)
      w[i * n + j] = v
      w[j * n + i] = v
      total += 2 * v
    }
  }
  return { w, total }
}

/** One gradient-descent step with momentum and per-coordinate gains. Mutates `state`. */
export function stepTsne(state: TsneState) {
  const { p, y, velocity, gains } = state
  const n = y.length
  const exaggeration = state.iteration < EXAGGERATION_STEPS ? EXAGGERATION : 1
  const momentum = state.iteration < EXAGGERATION_STEPS ? 0.5 : 0.8
  const { w, total } = mapWeights(y)

  const gradient = y.map((point, i) => {
    let gx = 0
    let gy = 0
    for (let j = 0; j < n; j++) {
      if (j === i) continue
      const weight = w[i * n + j]
      const force = 4 * (exaggeration * p[i][j] - weight / total) * weight
      gx += force * (point[0] - y[j][0])
      gy += force * (point[1] - y[j][1])
    }
    return [gx, gy]
  })

  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 2; k++) {
      const g = gradient[i][k]
      const sameSign = Math.sign(g) === Math.sign(velocity[i][k])
      gains[i][k] = Math.max(0.01, sameSign ? gains[i][k] * 0.8 : gains[i][k] + 0.2)
      velocity[i][k] = momentum * velocity[i][k] - LEARNING_RATE * gains[i][k] * g
      y[i][k] += velocity[i][k]
    }
  }

  // Keep the map centred on (0, 0).
  const meanX = y.reduce((s, v) => s + v[0], 0) / n
  const meanY = y.reduce((s, v) => s + v[1], 0) / n
  for (const point of y) {
    point[0] -= meanX
    point[1] -= meanY
  }
  state.iteration++
}

export function runTsne(data: Matrix, perplexity: number, seed: number, iterations = TSNE_ITERATIONS) {
  const state = createTsne(data, perplexity, seed)
  for (let i = 0; i < iterations; i++) stepTsne(state)
  return state
}

/** KL divergence between the neighbour probabilities P and the map's Q. Lower is better. */
export function klDivergence(state: TsneState) {
  const { w, total } = mapWeights(state.y)
  const n = state.y.length
  let sum = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const p = state.p[i][j]
      if (i !== j && p > 0) sum += p * Math.log(p / Math.max(w[i * n + j] / total, 1e-300))
    }
  }
  return sum
}

/** Indices of the k closest other rows, nearest first. */
export function nearestNeighbors(data: readonly (readonly number[])[], k: number): number[][] {
  return data.map((row, i) =>
    data
      .map((other, j) => ({ j, d: squaredDistance(row, other) }))
      .filter((item) => item.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, k)
      .map((item) => item.j),
  )
}

/** Average share of each point's true neighbours that are still its neighbours on the map. */
export function neighborsKept(truth: number[][], map: readonly (readonly number[])[]) {
  const k = truth[0].length
  const near = nearestNeighbors(map, k)
  const shared = truth.reduce((sum, row, i) => sum + row.filter((j) => near[i].includes(j)).length, 0)
  return shared / (truth.length * k)
}

/** Number of connected pieces when every point is linked to its listed neighbours. */
export function connectedPieces(neighbors: number[][]) {
  const parent = neighbors.map((_, i) => i)
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])))
  neighbors.forEach((row, i) => row.forEach((j) => (parent[find(i)] = find(j))))
  return new Set(parent.map((_, i) => find(i))).size
}

export type GroupSummary = {
  centers: number[][]
  /** Typical (root-mean-square) distance of a group's points from its centre. */
  radii: number[]
}

export function summarizeGroups(data: readonly (readonly number[])[], labels: readonly number[], groups: number): GroupSummary {
  const centers: number[][] = []
  const radii: number[] = []
  for (let g = 0; g < groups; g++) {
    const rows = data.filter((_, i) => labels[i] === g)
    const center = rows[0].map((_, d) => rows.reduce((s, row) => s + row[d], 0) / rows.length)
    centers.push(center)
    radii.push(Math.sqrt(rows.reduce((s, row) => s + squaredDistance(row, center), 0) / rows.length))
  }
  return { centers, radii }
}

export const SONG_GROUPS = ['Lullaby', 'Jazz', 'Folk', 'Dance', 'Metal'] as const
const PER_GROUP = 24
export const SONG_FEATURES = 10
/** How far each group's centre sits from the origin, and how much its songs vary. */
const GROUP_OFFSET = [4, 4, 4, 4, 14]
const GROUP_SPREAD = [0.25, 0.8, 0.45, 0.45, 0.45]

/**
 * 120 invented songs, 5 groups, 10 numbers each. Group g is shifted along
 * feature g; every feature also gets random noise.
 */
export function makeSongs(seed = 7) {
  const rng = createRandom(seed)
  const data: Matrix = []
  const labels: number[] = []
  for (let g = 0; g < SONG_GROUPS.length; g++) {
    for (let s = 0; s < PER_GROUP; s++) {
      data.push(
        Array.from({ length: SONG_FEATURES }, (_, d) => (d === g ? GROUP_OFFSET[g] : 0) + rng.normal(0, GROUP_SPREAD[g])),
      )
      labels.push(g)
    }
  }
  return { data, labels }
}

/** 36 points in three blobs on a 10 × 10 square, for the neighbour-graph demo. */
export function makeGraphPoints(seed = 3) {
  const rng = createRandom(seed)
  const centers = [
    [2.2, 7],
    [5, 2.5],
    [7.8, 7],
  ]
  return centers.flatMap(([cx, cy]) =>
    Array.from({ length: 12 }, (): [number, number] => [rng.normal(cx, 0.65), rng.normal(cy, 0.65)]),
  )
}
