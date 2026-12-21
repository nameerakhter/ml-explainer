/**
 * Clustering algorithms for the unsupervised-learning track.
 * Pure functions, no React. All randomness comes from a seeded RNG so every
 * reader sees the same numbers.
 */

export type Vec2 = { x: number; y: number }

// ---------------------------------------------------------------------------
// Seeded randomness
// ---------------------------------------------------------------------------

/** Mulberry32: a small, fast, seeded PRNG. Returns numbers in [0, 1). */
export function createRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normal sample (Box–Muller). */
export function gaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-12)
  const v = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// ---------------------------------------------------------------------------
// Distances
// ---------------------------------------------------------------------------

export function squaredDistance(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return dx * dx + dy * dy
}

export function distance(a: Vec2, b: Vec2): number {
  return Math.sqrt(squaredDistance(a, b))
}

// ---------------------------------------------------------------------------
// k-means
// ---------------------------------------------------------------------------

/** Index of the nearest centroid for every point (ties go to the lower index). */
export function assignToNearest(points: Vec2[], centroids: Vec2[]): number[] {
  return points.map((point) => {
    let best = 0
    let bestDistance = Infinity
    centroids.forEach((centroid, index) => {
      const d = squaredDistance(point, centroid)
      if (d < bestDistance) {
        bestDistance = d
        best = index
      }
    })
    return best
  })
}

/**
 * Move every centroid to the mean of the points assigned to it.
 * A centroid with no points keeps its position (one common convention).
 */
export function updateCentroids(
  points: Vec2[],
  assignment: number[],
  centroids: Vec2[],
): Vec2[] {
  const sums = centroids.map(() => ({ x: 0, y: 0, n: 0 }))
  points.forEach((point, index) => {
    const sum = sums[assignment[index]]
    sum.x += point.x
    sum.y += point.y
    sum.n += 1
  })
  return sums.map((sum, index) =>
    sum.n === 0 ? centroids[index] : { x: sum.x / sum.n, y: sum.y / sum.n },
  )
}

/** Sum of squared distances from each point to its assigned centroid. */
export function inertia(
  points: Vec2[],
  centroids: Vec2[],
  assignment: number[],
): number {
  return points.reduce(
    (total, point, index) =>
      total + squaredDistance(point, centroids[assignment[index]]),
    0,
  )
}

export type KMeansPhase = 'assign' | 'update'

/**
 * A k-means run you can advance one half-step at a time.
 * `next` says which half-step happens on the next call to `kMeansStep`.
 */
export type KMeansState = {
  centroids: Vec2[]
  /** null until the first assign step. */
  assignment: number[] | null
  next: KMeansPhase
  /** Completed assign+update rounds. */
  round: number
  converged: boolean
  /** How far centroids moved in the last update step (sum of distances). */
  lastShift: number
  /** How many points changed cluster in the last assign step. */
  lastChanged: number
}

export function initKMeansState(centroids: Vec2[]): KMeansState {
  return {
    centroids,
    assignment: null,
    next: 'assign',
    round: 0,
    converged: false,
    lastShift: 0,
    lastChanged: 0,
  }
}

const SHIFT_TOLERANCE = 1e-9

/** Advance one half-step: assign points, or move centroids. */
export function kMeansStep(points: Vec2[], state: KMeansState): KMeansState {
  if (state.converged || state.centroids.length === 0) return state

  if (state.next === 'assign') {
    const assignment = assignToNearest(points, state.centroids)
    const lastChanged = state.assignment
      ? assignment.filter((cluster, i) => cluster !== state.assignment?.[i])
        .length
      : points.length
    // Same assignment as last round: the next update cannot move anything.
    const converged = state.assignment !== null && lastChanged === 0
    return { ...state, assignment, next: 'update', lastChanged, converged }
  }

  const assignment = state.assignment ?? assignToNearest(points, state.centroids)
  const centroids = updateCentroids(points, assignment, state.centroids)
  const lastShift = centroids.reduce(
    (total, centroid, index) => total + distance(centroid, state.centroids[index]),
    0,
  )
  return {
    ...state,
    centroids,
    assignment,
    next: 'assign',
    round: state.round + 1,
    lastShift,
    converged: lastShift < SHIFT_TOLERANCE,
  }
}

/** Run k-means from the given start until nothing changes (or maxRounds). */
export function runKMeans(
  points: Vec2[],
  initialCentroids: Vec2[],
  maxRounds = 100,
): KMeansState {
  let state = initKMeansState(initialCentroids)
  // Two half-steps per round.
  for (let i = 0; i < maxRounds * 2 && !state.converged; i++) {
    state = kMeansStep(points, state)
  }
  return state
}

/** Pick k distinct data points at random as starting centroids (Forgy init). */
export function randomInit(
  points: Vec2[],
  k: number,
  rng: () => number,
): Vec2[] {
  const indices = points.map((_, i) => i)
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }
  return indices.slice(0, k).map((i) => ({ ...points[i] }))
}

/**
 * k-means++ init: first centroid at random, each next one picked with
 * probability proportional to its squared distance to the nearest chosen one.
 */
export function kMeansPlusPlusInit(
  points: Vec2[],
  k: number,
  rng: () => number,
): Vec2[] {
  if (points.length === 0 || k <= 0) return []
  const centroids: Vec2[] = [{ ...points[Math.floor(rng() * points.length)] }]
  while (centroids.length < k) {
    const weights = points.map((point) =>
      Math.min(...centroids.map((c) => squaredDistance(point, c))),
    )
    const total = weights.reduce((a, b) => a + b, 0)
    if (total === 0) {
      centroids.push({ ...points[Math.floor(rng() * points.length)] })
      continue
    }
    let target = rng() * total
    let chosen = points.length - 1
    for (let i = 0; i < points.length; i++) {
      target -= weights[i]
      if (target <= 0) {
        chosen = i
        break
      }
    }
    centroids.push({ ...points[chosen] })
  }
  return centroids
}

export type KMeansResult = {
  centroids: Vec2[]
  assignment: number[]
  inertia: number
  rounds: number
}

/** Best of `restarts` k-means++ runs (lowest inertia). */
export function bestKMeans(
  points: Vec2[],
  k: number,
  seed: number,
  restarts = 10,
): KMeansResult {
  const rng = createRng(seed)
  let best: KMeansResult | null = null
  for (let r = 0; r < restarts; r++) {
    const state = runKMeans(points, kMeansPlusPlusInit(points, k, rng))
    const assignment = state.assignment ?? assignToNearest(points, state.centroids)
    const score = inertia(points, state.centroids, assignment)
    if (!best || score < best.inertia) {
      best = {
        centroids: state.centroids,
        assignment,
        inertia: score,
        rounds: state.round,
      }
    }
  }
  if (!best) throw new Error('bestKMeans needs restarts >= 1')
  return best
}

/** Inertia of the best k-means solution for k = 1..kMax (the elbow plot). */
export function elbowCurve(
  points: Vec2[],
  kMax: number,
  seed: number,
  restarts = 10,
): KMeansResult[] {
  return Array.from({ length: kMax }, (_, i) =>
    bestKMeans(points, i + 1, seed + i, restarts),
  )
}

// ---------------------------------------------------------------------------
// Agglomerative (hierarchical) clustering
// ---------------------------------------------------------------------------

export type Linkage = 'single' | 'complete' | 'average'

/**
 * One merge in the dendrogram. Leaves are ids 0..n-1; the cluster created by
 * merge i gets id n+i (the SciPy convention).
 */
export type Merge = {
  a: number
  b: number
  /** Linkage distance between a and b when they merged (merge height). */
  height: number
  size: number
}

/**
 * Bottom-up clustering: start with every point alone, then repeatedly merge
 * the two closest clusters. O(n^3), fine for the small sets in the lessons.
 */
export function agglomerative(points: Vec2[], linkage: Linkage): Merge[] {
  const n = points.length
  type Cluster = { id: number; members: number[] }
  let clusters: Cluster[] = points.map((_, i) => ({ id: i, members: [i] }))
  const pointDistance = points.map((p) => points.map((q) => distance(p, q)))

  const clusterDistance = (a: Cluster, b: Cluster) => {
    let min = Infinity
    let max = -Infinity
    let sum = 0
    for (const i of a.members) {
      for (const j of b.members) {
        const d = pointDistance[i][j]
        if (d < min) min = d
        if (d > max) max = d
        sum += d
      }
    }
    if (linkage === 'single') return min
    if (linkage === 'complete') return max
    return sum / (a.members.length * b.members.length)
  }

  const merges: Merge[] = []
  while (clusters.length > 1) {
    let bestI = 0
    let bestJ = 1
    let bestDistance = Infinity
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const d = clusterDistance(clusters[i], clusters[j])
        if (d < bestDistance) {
          bestDistance = d
          bestI = i
          bestJ = j
        }
      }
    }
    const a = clusters[bestI]
    const b = clusters[bestJ]
    const merged: Cluster = {
      id: n + merges.length,
      members: [...a.members, ...b.members],
    }
    merges.push({
      a: a.id,
      b: b.id,
      height: bestDistance,
      size: merged.members.length,
    })
    clusters = clusters.filter((_, index) => index !== bestI && index !== bestJ)
    clusters.push(merged)
  }
  return merges
}

/**
 * Cut the dendrogram at `height`: keep every merge at or below the line.
 * Returns a cluster label per point, numbered 0.. in order of first leaf.
 */
export function cutDendrogram(
  n: number,
  merges: Merge[],
  height: number,
): number[] {
  const parent = Array.from({ length: n + merges.length }, (_, i) => i)
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]]
      i = parent[i]
    }
    return i
  }
  merges.forEach((merge, index) => {
    if (merge.height <= height) {
      const id = n + index
      parent[find(merge.a)] = id
      parent[find(merge.b)] = id
    }
  })
  const labelOf = new Map<number, number>()
  return Array.from({ length: n }, (_, i) => {
    const root = find(i)
    if (!labelOf.has(root)) labelOf.set(root, labelOf.size)
    return labelOf.get(root) as number
  })
}

/** Number of clusters you get by cutting at `height`. */
export function clusterCountAt(n: number, merges: Merge[], height: number) {
  return n - merges.filter((merge) => merge.height <= height).length
}

/** Left-to-right leaf order for drawing the dendrogram without crossings. */
export function dendrogramLeafOrder(n: number, merges: Merge[]): number[] {
  if (n === 0) return []
  if (merges.length === 0) return [0]
  const order: number[] = []
  const visit = (id: number) => {
    if (id < n) {
      order.push(id)
      return
    }
    const merge = merges[id - n]
    visit(merge.a)
    visit(merge.b)
  }
  visit(n + merges.length - 1)
  return order
}

// ---------------------------------------------------------------------------
// DBSCAN
// ---------------------------------------------------------------------------

export type PointRole = 'core' | 'border' | 'noise'

export type DbscanResult = {
  /** Cluster label per point; -1 means noise. */
  labels: number[]
  roles: PointRole[]
  clusterCount: number
}

/** Indices of all points within `eps` of point i (including i). */
export function regionQuery(points: Vec2[], i: number, eps: number): number[] {
  const eps2 = eps * eps
  const result: number[] = []
  points.forEach((point, j) => {
    if (squaredDistance(points[i], point) <= eps2) result.push(j)
  })
  return result
}

/**
 * DBSCAN (Ester et al., 1996). A point is core if at least `minPts` points
 * (itself included) lie within `eps`. Clusters grow from core points; points
 * reached only as neighbours are border points; everything else is noise.
 */
export function dbscan(points: Vec2[], eps: number, minPts: number): DbscanResult {
  const n = points.length
  const neighbors = points.map((_, i) => regionQuery(points, i, eps))
  const isCore = neighbors.map((list) => list.length >= minPts)
  const labels = new Array<number>(n).fill(-1)
  let clusterCount = 0

  for (let i = 0; i < n; i++) {
    if (labels[i] !== -1 || !isCore[i]) continue
    const cluster = clusterCount++
    labels[i] = cluster
    const queue = [i]
    while (queue.length > 0) {
      const current = queue.shift() as number
      if (!isCore[current]) continue
      for (const j of neighbors[current]) {
        if (labels[j] === -1) {
          labels[j] = cluster
          if (isCore[j]) queue.push(j)
        }
      }
    }
  }

  const roles: PointRole[] = labels.map((label, i) =>
    isCore[i] ? 'core' : label === -1 ? 'noise' : 'border',
  )
  return { labels, roles, clusterCount }
}
