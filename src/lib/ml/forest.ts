/**
 * Random forests: many decision trees, each trained on a bootstrap sample and allowed to look
 * at a random subset of features at every split. The forest predicts by majority vote.
 * Pure functions, no React.
 */
import {
  buildClassTree,
  type ClassNode,
  type ClassSample,
  createRng,
  type Criterion,
  predictClass,
} from './trees'

/** Draws n indices from 0…n−1 with replacement: some appear twice or more, some never. */
export function bootstrapIndices(n: number, rng: () => number) {
  return Array.from({ length: n }, () => Math.floor(rng() * n))
}

/** How often each index appears in a bootstrap sample. */
export function bootstrapCounts(indices: number[], n: number) {
  const counts = new Array<number>(n).fill(0)
  for (const i of indices) counts[i]++
  return counts
}

export type ForestTree = {
  tree: ClassNode
  /** How many times each training sample was drawn for this tree (0 = out of bag). */
  counts: number[]
}

export type ForestOptions = {
  treeCount: number
  seed: number
  criterion: Criterion
  maxDepth: number
  classCount: number
  featureCount: number
  /** Features tried at each split. Default: about √featureCount, at least 1. */
  maxFeatures?: number
}

export function buildForest(samples: ClassSample[], options: ForestOptions): ForestTree[] {
  const rng = createRng(options.seed)
  const maxFeatures = options.maxFeatures ?? Math.max(1, Math.round(Math.sqrt(options.featureCount)))
  return Array.from({ length: options.treeCount }, () => {
    const indices = bootstrapIndices(samples.length, rng)
    const tree = buildClassTree(
      indices.map((i) => samples[i]),
      {
        criterion: options.criterion,
        maxDepth: options.maxDepth,
        classCount: options.classCount,
        featureCount: options.featureCount,
        maxFeatures,
        rng,
      },
    )
    return { tree, counts: bootstrapCounts(indices, samples.length) }
  })
}

export type ForestVote = {
  /** Votes per class. */
  votes: number[]
  label: number
  /** Share of trees that voted for the winner. */
  confidence: number
}

/** Majority vote of the trees. Ties go to the lower label. */
export function forestVote(trees: ForestTree[], x: number[], classCount: number): ForestVote {
  const votes = new Array<number>(classCount).fill(0)
  for (const t of trees) votes[predictClass(t.tree, x).label]++
  const top = Math.max(...votes)
  const label = votes.indexOf(top)
  return { votes, label, confidence: trees.length ? top / trees.length : 0 }
}

/**
 * Out-of-bag accuracy: each training sample is judged only by trees that never saw it.
 * A free estimate of accuracy on new data. Samples that every tree saw are skipped.
 */
export function outOfBagAccuracy(trees: ForestTree[], samples: ClassSample[], classCount: number) {
  let judged = 0
  let correct = 0
  samples.forEach((sample, i) => {
    const unseen = trees.filter((t) => t.counts[i] === 0)
    if (unseen.length === 0) return
    judged++
    if (forestVote(unseen, sample.x, classCount).label === sample.label) correct++
  })
  return judged ? correct / judged : 0
}

/** Average out-of-bag accuracy of the trees on their own: how good one tree is on unseen pets. */
export function singleTreeOutOfBagAccuracy(trees: ForestTree[], samples: ClassSample[]) {
  const scores = trees
    .map((t) => {
      const unseen = samples.filter((_, i) => t.counts[i] === 0)
      if (unseen.length === 0) return null
      return unseen.filter((s) => predictClass(t.tree, s.x).label === s.label).length / unseen.length
    })
    .filter((s): s is number => s !== null)
  return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
}
