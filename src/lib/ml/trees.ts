/**
 * Decision trees (CART) for classification and regression, plus a seeded random source for
 * bootstrap samples. Pure functions, no React.
 *
 * Split rule everywhere: go LEFT when x[feature] <= threshold, else RIGHT.
 */

export type Criterion = 'gini' | 'entropy'

export type ClassSample = { x: number[]; label: number }
export type RegressionSample = { x: number[]; y: number }

// ---------------------------------------------------------------------------
// Impurity
// ---------------------------------------------------------------------------

/** Gini impurity: chance that two pets drawn at random (with replacement) have different labels. */
export function gini(counts: number[]) {
  const total = counts.reduce((a, b) => a + b, 0)
  if (total === 0) return 0
  return 1 - counts.reduce((sum, c) => sum + (c / total) ** 2, 0)
}

/** Entropy in bits: how many yes/no questions you need on average to learn the label. */
export function entropy(counts: number[]) {
  const total = counts.reduce((a, b) => a + b, 0)
  if (total === 0) return 0
  const bits = -counts.reduce((sum, c) => (c === 0 ? sum : sum + (c / total) * Math.log2(c / total)), 0)
  return Math.max(0, bits)
}

export function impurity(counts: number[], criterion: Criterion) {
  return criterion === 'gini' ? gini(counts) : entropy(counts)
}

export function classCounts(samples: ClassSample[], classCount: number) {
  const counts = new Array<number>(classCount).fill(0)
  for (const s of samples) counts[s.label]++
  return counts
}

export type SplitScore = {
  feature: number
  threshold: number
  leftCounts: number[]
  rightCounts: number[]
  leftImpurity: number
  rightImpurity: number
  /** Impurity of the children, weighted by how many samples go to each side. */
  weightedImpurity: number
  parentImpurity: number
  /** parentImpurity − weightedImpurity. For entropy this is the information gain. */
  gain: number
}

/** Scores one candidate split of a classification node. */
export function scoreSplit(
  samples: ClassSample[],
  feature: number,
  threshold: number,
  criterion: Criterion,
  classCount: number,
): SplitScore {
  const left = samples.filter((s) => s.x[feature] <= threshold)
  const right = samples.filter((s) => s.x[feature] > threshold)
  const leftCounts = classCounts(left, classCount)
  const rightCounts = classCounts(right, classCount)
  const parentImpurity = impurity(classCounts(samples, classCount), criterion)
  const leftImpurity = impurity(leftCounts, criterion)
  const rightImpurity = impurity(rightCounts, criterion)
  const n = samples.length || 1
  const weightedImpurity = (left.length / n) * leftImpurity + (right.length / n) * rightImpurity
  return {
    feature,
    threshold,
    leftCounts,
    rightCounts,
    leftImpurity,
    rightImpurity,
    weightedImpurity,
    parentImpurity,
    gain: parentImpurity - weightedImpurity,
  }
}

/** Candidate thresholds: midpoints between neighboring distinct values of one feature. */
export function candidateThresholds(values: number[]) {
  const sorted = [...new Set(values)].sort((a, b) => a - b)
  const thresholds: number[] = []
  for (let i = 0; i < sorted.length - 1; i++) thresholds.push((sorted[i] + sorted[i + 1]) / 2)
  return thresholds
}

/** Best split over the given features, or null if no split lowers the impurity. */
export function bestClassSplit(
  samples: ClassSample[],
  features: number[],
  criterion: Criterion,
  classCount: number,
): SplitScore | null {
  let best: SplitScore | null = null
  for (const feature of features) {
    for (const threshold of candidateThresholds(samples.map((s) => s.x[feature]))) {
      const score = scoreSplit(samples, feature, threshold, criterion, classCount)
      if (!best || score.gain > best.gain + 1e-12) best = score
    }
  }
  return best && best.gain > 1e-12 ? best : null
}

// ---------------------------------------------------------------------------
// Seeded randomness (for bootstrap samples and random feature choice)
// ---------------------------------------------------------------------------

/** Mulberry32: small, fast, seeded random numbers in [0, 1). Same seed → same sequence. */
export function createRng(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Picks `size` items from `items` uniformly without replacement. */
function sampleWithoutReplacement<T>(items: T[], size: number, rng: () => number) {
  const pool = [...items]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, size)
}

// ---------------------------------------------------------------------------
// Classification tree
// ---------------------------------------------------------------------------

export type ClassNode = {
  /** Path from the root: '' is the root, 'L' its left child, 'LR' the right child of that, … */
  id: string
  depth: number
  counts: number[]
  samples: number
  impurity: number
  /** Majority label. Ties go to the lower label. */
  prediction: number
  split?: { feature: number; threshold: number; gain: number }
  left?: ClassNode
  right?: ClassNode
}

export type ClassTreeOptions = {
  criterion: Criterion
  maxDepth: number
  classCount: number
  featureCount: number
  /** Don't split nodes with fewer samples than this. Default 2. */
  minSamplesSplit?: number
  /** Random forests: number of features to try at each split, chosen at random. Default: all. */
  maxFeatures?: number
  rng?: () => number
}

export function buildClassTree(samples: ClassSample[], options: ClassTreeOptions): ClassNode {
  return growClassNode(samples, options, '', 0)
}

function growClassNode(samples: ClassSample[], options: ClassTreeOptions, id: string, depth: number): ClassNode {
  const counts = classCounts(samples, options.classCount)
  const node: ClassNode = {
    id,
    depth,
    counts,
    samples: samples.length,
    impurity: impurity(counts, options.criterion),
    prediction: counts.indexOf(Math.max(...counts)),
  }
  const minSamples = options.minSamplesSplit ?? 2
  if (depth >= options.maxDepth || samples.length < minSamples || node.impurity < 1e-12) return node

  const allFeatures = Array.from({ length: options.featureCount }, (_, i) => i)
  const features =
    options.maxFeatures && options.maxFeatures < options.featureCount && options.rng
      ? sampleWithoutReplacement(allFeatures, options.maxFeatures, options.rng)
      : allFeatures
  const split = bestClassSplit(samples, features, options.criterion, options.classCount)
  if (!split) return node

  node.split = { feature: split.feature, threshold: split.threshold, gain: split.gain }
  node.left = growClassNode(
    samples.filter((s) => s.x[split.feature] <= split.threshold),
    options,
    `${id}L`,
    depth + 1,
  )
  node.right = growClassNode(
    samples.filter((s) => s.x[split.feature] > split.threshold),
    options,
    `${id}R`,
    depth + 1,
  )
  return node
}

/** The leaf a point lands in. */
export function findLeaf<N extends { split?: { feature: number; threshold: number }; left?: N; right?: N }>(
  node: N,
  x: number[],
): N {
  let current = node
  while (current.split && current.left && current.right) {
    current = x[current.split.feature] <= current.split.threshold ? current.left : current.right
  }
  return current
}

export function predictClass(tree: ClassNode, x: number[]) {
  const leaf = findLeaf(tree, x)
  return { label: leaf.prediction, confidence: leaf.samples ? leaf.counts[leaf.prediction] / leaf.samples : 1, leaf }
}

/** All nodes, root first (pre-order). */
export function flattenTree<N extends { left?: N; right?: N }>(node: N): N[] {
  const out: N[] = [node]
  if (node.left) out.push(...flattenTree(node.left))
  if (node.right) out.push(...flattenTree(node.right))
  return out
}

export function leaves<N extends { left?: N; right?: N }>(node: N) {
  return flattenTree(node).filter((n) => !n.left)
}

export function treeAccuracy(tree: ClassNode, samples: ClassSample[]) {
  if (samples.length === 0) return 0
  return samples.filter((s) => predictClass(tree, s.x).label === s.label).length / samples.length
}

export type Bounds = { min: number[]; max: number[] }

/**
 * The box of input space that a node covers, given the overall bounds.
 * Follows the path in the node id ('L'/'R' steps from the root).
 */
export function nodeBounds<N extends { split?: { feature: number; threshold: number }; left?: N; right?: N }>(
  root: N,
  id: string,
  outer: Bounds,
): Bounds {
  const bounds = { min: [...outer.min], max: [...outer.max] }
  let current: N | undefined = root
  for (const step of id) {
    if (!current?.split) break
    const { feature, threshold } = current.split
    if (step === 'L') {
      bounds.max[feature] = Math.min(bounds.max[feature], threshold)
      current = current.left
    } else {
      bounds.min[feature] = Math.max(bounds.min[feature], threshold)
      current = current.right
    }
  }
  return bounds
}

// ---------------------------------------------------------------------------
// Regression tree (used by gradient boosting)
// ---------------------------------------------------------------------------

export type RegressionNode = {
  id: string
  depth: number
  samples: number
  /** Mean of y in this node: the prediction for every point that lands here. */
  value: number
  /** Mean squared error around the mean (variance). */
  mse: number
  split?: { feature: number; threshold: number; gain: number }
  left?: RegressionNode
  right?: RegressionNode
}

function meanAndMse(samples: RegressionSample[]) {
  if (samples.length === 0) return { mean: 0, mse: 0 }
  const mean = samples.reduce((s, p) => s + p.y, 0) / samples.length
  const mse = samples.reduce((s, p) => s + (p.y - mean) ** 2, 0) / samples.length
  return { mean, mse }
}

export function buildRegressionTree(
  samples: RegressionSample[],
  options: { maxDepth: number; featureCount: number; minSamplesLeaf?: number },
  id = '',
  depth = 0,
): RegressionNode {
  const { mean, mse } = meanAndMse(samples)
  const node: RegressionNode = { id, depth, samples: samples.length, value: mean, mse }
  const minLeaf = options.minSamplesLeaf ?? 1
  if (depth >= options.maxDepth || samples.length < 2 * minLeaf || mse < 1e-12) return node

  let best: { feature: number; threshold: number; gain: number } | null = null
  for (let feature = 0; feature < options.featureCount; feature++) {
    for (const threshold of candidateThresholds(samples.map((s) => s.x[feature]))) {
      const left = samples.filter((s) => s.x[feature] <= threshold)
      const right = samples.filter((s) => s.x[feature] > threshold)
      if (left.length < minLeaf || right.length < minLeaf) continue
      const weighted =
        (left.length * meanAndMse(left).mse + right.length * meanAndMse(right).mse) / samples.length
      const gain = mse - weighted
      if (!best || gain > best.gain + 1e-12) best = { feature, threshold, gain }
    }
  }
  if (!best || best.gain <= 1e-12) return node

  const split = best
  node.split = split
  node.left = buildRegressionTree(
    samples.filter((s) => s.x[split.feature] <= split.threshold),
    options,
    `${id}L`,
    depth + 1,
  )
  node.right = buildRegressionTree(
    samples.filter((s) => s.x[split.feature] > split.threshold),
    options,
    `${id}R`,
    depth + 1,
  )
  return node
}

export function predictRegressionTree(tree: RegressionNode, x: number[]) {
  return findLeaf(tree, x).value
}
