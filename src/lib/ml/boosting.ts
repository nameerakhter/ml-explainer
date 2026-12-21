/**
 * Gradient boosting for regression with squared error: start from the mean, then add small
 * regression trees, each fitted to the current residuals (what is still wrong).
 * Pure functions, no React.
 */
import type { XYPoint } from './polynomial'
import { buildRegressionTree, predictRegressionTree, type RegressionNode } from './trees'

export type BoostRound = {
  /** The tree fitted in this round, to the residuals left after the previous rounds. */
  tree: RegressionNode
  /** Residuals (actual − prediction) the tree was fitted to, one per training point. */
  residuals: number[]
  trainMse: number
  testMse: number
}

export type BoostModel = {
  /** Starting prediction for every input: the mean of the training targets. */
  base: number
  learningRate: number
  rounds: BoostRound[]
  /** Errors before any tree is added (round 0). */
  baseTrainMse: number
  baseTestMse: number
}

export type BoostOptions = { rounds: number; learningRate: number; maxDepth: number }

function mse(points: XYPoint[], predict: (x: number) => number) {
  return points.length ? points.reduce((s, p) => s + (p.y - predict(p.x)) ** 2, 0) / points.length : 0
}

export function trainBoosting(train: XYPoint[], test: XYPoint[], options: BoostOptions): BoostModel {
  const base = train.reduce((s, p) => s + p.y, 0) / train.length
  const trees: RegressionNode[] = []
  const predict = (x: number) =>
    trees.reduce((sum, tree) => sum + options.learningRate * predictRegressionTree(tree, [x]), base)

  const rounds: BoostRound[] = []
  const baseTrainMse = mse(train, predict)
  const baseTestMse = mse(test, predict)
  for (let r = 0; r < options.rounds; r++) {
    const residuals = train.map((p) => p.y - predict(p.x))
    const tree = buildRegressionTree(
      train.map((p, i) => ({ x: [p.x], y: residuals[i] })),
      { maxDepth: options.maxDepth, featureCount: 1 },
    )
    trees.push(tree)
    rounds.push({ tree, residuals, trainMse: mse(train, predict), testMse: mse(test, predict) })
  }
  return { base, learningRate: options.learningRate, rounds, baseTrainMse, baseTestMse }
}

/** Prediction after the first `upTo` rounds (0 = only the base value). */
export function predictBoosting(model: BoostModel, x: number, upTo: number) {
  let sum = model.base
  for (let r = 0; r < Math.min(upTo, model.rounds.length); r++) {
    sum += model.learningRate * predictRegressionTree(model.rounds[r].tree, [x])
  }
  return sum
}
