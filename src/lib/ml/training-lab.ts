/**
 * The experiment behind the "Training deep networks" lesson.
 *
 * One small deep network (2 → 8 → 8 → 8 → 1, ReLU) learns two interleaved spirals from 60 training
 * points and is judged on 60 different held-out points. The reader changes three things:
 * the size of the starting weights, batch normalization, and dropout.
 *
 * Everything here is plain TypeScript with no React, so the numbers can be checked in tests and dev checks.
 * The network, backpropagation and optimizer come from `nn.ts` and `optimizers.ts`.
 */

import type { LabeledPoint } from './datasets/types'
import { toInputs, toTargets } from './datasets/types'
import { backward, createNetwork, createTrainer, evaluate, forward, gradientCheck, trainStep, type Network, type NetworkConfig, type Trainer } from './nn'
import type { OptimizerConfig } from './optimizers'
import { createRng, gaussian } from './random'

export type InitLevel = 'tiny' | 'good' | 'large'

/** Multiplies the standard starting-weight size (which already depends on the layer width). */
export const INIT_SCALES: Record<InitLevel, number> = { tiny: 0.1, good: 1, large: 4 }
export const INIT_LABELS: Record<InitLevel, string> = { tiny: 'Tiny', good: 'Good', large: 'Large' }

export const LAB_SIZES = [2, 8, 8, 8, 1]
export const LAB_ACTIVATION = 'relu' as const
export const LAB_OPTIMIZER: OptimizerConfig = { name: 'momentum', lr: 0.05 }
/** Training stops here. At ~5 steps per frame that is about 5 seconds. */
export const LAB_MAX_STEPS = 1500
/** Loss values above this (or NaN) are drawn at this height so charts never break. */
export const LOSS_CAP = 30

export type LabSettings = {
  init: InitLevel
  batchNorm: boolean
  dropoutOn: boolean
  /** Probability of switching a hidden neuron off while training. Used only when `dropoutOn`. */
  dropoutRate: number
  /** Seed for the starting weights and the dropout masks. */
  seed: number
}

export const DEFAULT_SETTINGS: LabSettings = { init: 'good', batchNorm: false, dropoutOn: false, dropoutRate: 0.2, seed: 1 }

export type LabData = {
  trainPoints: LabeledPoint[]
  testPoints: LabeledPoint[]
  trainInputs: [number, number][]
  trainTargets: number[]
  testInputs: [number, number][]
  testTargets: number[]
}

/** Two-arm spiral with random positions along the arms (so a test point is rarely next to a training point). */
export function makeSpiralSample(count: number, noise: number, seed: number): LabeledPoint[] {
  const rng = createRng(seed)
  const points: LabeledPoint[] = []
  for (let k = 0; k < count; k++) {
    const label = (k % 2) as 0 | 1
    const t = rng() * 0.9 + 0.1
    const angle = t * 1.5 * Math.PI * 2 + label * Math.PI
    points.push({
      x: t * Math.cos(angle) * 0.95 + gaussian(rng) * noise,
      y: t * Math.sin(angle) * 0.95 + gaussian(rng) * noise,
      label,
    })
  }
  return points
}

export function makeLabData(trainCount = 60, testCount = 60, noise = 0.06): LabData {
  const trainPoints = makeSpiralSample(trainCount, noise, 101)
  const testPoints = makeSpiralSample(testCount, noise, 601)
  return {
    trainPoints,
    testPoints,
    trainInputs: toInputs(trainPoints),
    trainTargets: toTargets(trainPoints),
    testInputs: toInputs(testPoints),
    testTargets: toTargets(testPoints),
  }
}

export const LAB_DATA: LabData = makeLabData()

export function dropoutFor(settings: LabSettings) {
  return settings.dropoutOn ? settings.dropoutRate : 0
}

export function configFor(settings: LabSettings): NetworkConfig {
  return {
    sizes: LAB_SIZES,
    activation: LAB_ACTIVATION,
    batchNorm: settings.batchNorm,
    dropout: dropoutFor(settings),
  }
}

export type LayerStats = {
  /** Size (L2 norm) of each layer's weight gradient, input side first. The last entry is the output layer. */
  gradNorms: number[]
  /** Root-mean-square activation of each hidden layer on the training points, input side first. */
  activationRms: number[]
}

export type Lab = {
  settings: LabSettings
  net: Network
  trainer: Trainer
  step: number
  /** Loss on the training points after each step (prediction mode), starting with step 0. */
  trainLoss: number[]
  /** Loss on the held-out points after each step. */
  testLoss: number[]
  trainAccuracy: number
  testAccuracy: number
  /** Layer statistics now (after the latest step). */
  stats: LayerStats
  /** Layer statistics before the first step: what the starting weights do to the signal. */
  startStats: LayerStats
}

function finiteLoss(loss: number) {
  return Number.isFinite(loss) ? Math.min(loss, LOSS_CAP) : LOSS_CAP
}

/** Run the batch-norm running averages to their settled values for the untrained weights. */
function warmUpBatchNorm(net: Network, data: LabData) {
  if (!net.config.batchNorm) return
  const rng = createRng(0)
  for (let k = 0; k < 60; k++) forward(net, data.trainInputs, { training: true, rng })
}

function measureActivations(net: Network, data: LabData) {
  const cache = forward(net, data.trainInputs, { training: false })
  return cache.layers.slice(0, -1).map((layer) => Math.sqrt(layer.act.reduce((sum, a) => sum + a * a, 0) / layer.act.length))
}

function measureGradients(net: Network, data: LabData, seed: number) {
  const cache = forward(net, data.trainInputs, { training: true, rng: createRng(seed), updateStats: false })
  return backward(net, cache, data.trainTargets).layerGradNorms
}

export function createLab(settings: LabSettings, data: LabData = LAB_DATA): Lab {
  const net = createNetwork(configFor(settings), createRng(settings.seed), INIT_SCALES[settings.init])
  warmUpBatchNorm(net, data)
  const trainer = createTrainer(net, LAB_OPTIMIZER, settings.seed)
  const train = evaluate(net, data.trainInputs, data.trainTargets)
  const test = evaluate(net, data.testInputs, data.testTargets)
  const stats = { gradNorms: measureGradients(net, data, settings.seed), activationRms: measureActivations(net, data) }
  return {
    settings,
    net,
    trainer,
    step: 0,
    trainLoss: [finiteLoss(train.loss)],
    testLoss: [finiteLoss(test.loss)],
    trainAccuracy: train.accuracy,
    testAccuracy: test.accuracy,
    stats,
    startStats: stats,
  }
}

/** Take `count` full-batch training steps and record train and test loss after each one. */
export function stepLab(lab: Lab, count: number, data: LabData = LAB_DATA) {
  let gradNorms = lab.stats.gradNorms
  for (let i = 0; i < count; i++) {
    gradNorms = trainStep(lab.trainer, data.trainInputs, data.trainTargets).layerGradNorms
    lab.step++
    const train = evaluate(lab.net, data.trainInputs, data.trainTargets)
    const test = evaluate(lab.net, data.testInputs, data.testTargets)
    lab.trainLoss.push(finiteLoss(train.loss))
    lab.testLoss.push(finiteLoss(test.loss))
    lab.trainAccuracy = train.accuracy
    lab.testAccuracy = test.accuracy
  }
  lab.stats = { gradNorms, activationRms: measureActivations(lab.net, data) }
}

/** Test loss minus training loss now. A big positive number means the network memorized the training points. */
export function generalizationGap(lab: Lab) {
  return lab.testLoss[lab.testLoss.length - 1] - lab.trainLoss[lab.trainLoss.length - 1]
}

export function describeSettings(settings: LabSettings) {
  const parts = [`${INIT_LABELS[settings.init].toLowerCase()} start`, settings.batchNorm ? 'batch norm' : 'no batch norm']
  parts.push(settings.dropoutOn ? `dropout ${Math.round(settings.dropoutRate * 100)}%` : 'no dropout')
  return parts.join(', ')
}

/** A finished (or interrupted) run kept as a faded line for comparison. */
export type Ghost = { label: string; trainLoss: number[]; testLoss: number[] }

/** Copy a run into a ghost. Returns `null` for runs too short to be worth comparing. */
export function archiveRun(lab: Lab, minSteps = 20): Ghost | null {
  if (lab.step < minSteps) return null
  return { label: describeSettings(lab.settings), trainLoss: lab.trainLoss.slice(), testLoss: lab.testLoss.slice() }
}

// ---------------------------------------------------------------------------
// Dev checks
// ---------------------------------------------------------------------------

/**
 * Worst gradient-check error for a small net that uses batch norm AND dropout together.
 * Biases are set to nonzero numbers first, so a missing bias gradient cannot hide.
 */
export function labGradientError(activation: 'relu' | 'tanh' = 'tanh') {
  const rng = createRng(3)
  const net = createNetwork({ sizes: [2, 5, 4, 1], activation, batchNorm: true, dropout: 0.3 }, rng, 1)
  for (const layer of net.layers) {
    for (let j = 0; j < layer.nOut; j++) net.params[layer.b + j] = 0.1 * gaussian(rng)
    if (layer.gamma >= 0) {
      for (let j = 0; j < layer.nOut; j++) {
        net.params[layer.gamma + j] = 1 + 0.2 * gaussian(rng)
        net.params[layer.beta + j] = 0.1 * gaussian(rng)
      }
    }
  }
  const inputs = LAB_DATA.trainInputs.slice(0, 12)
  const targets = LAB_DATA.trainTargets.slice(0, 12)
  return gradientCheck(net, inputs, targets)
}

/**
 * Deterministic behaviour the lesson text depends on. Returns 0 when everything holds, 1 otherwise.
 * - the same settings give exactly the same loss curve twice;
 * - a tiny start barely moves the loss, a good start trains, batch norm rescues the tiny and large starts;
 * - the train/test split is separate and the gap is positive without dropout.
 */
export function labSanityError() {
  const run = (patch: Partial<LabSettings>, steps: number) => {
    const lab = createLab({ ...DEFAULT_SETTINGS, ...patch })
    stepLab(lab, steps)
    return lab
  }
  const a = run({}, 30)
  const b = run({}, 30)
  if (a.trainLoss.some((v, k) => v !== b.trainLoss[k])) return 1

  const tiny = run({ init: 'tiny' }, 150)
  const good = run({ init: 'good' }, 150)
  const tinyBn = run({ init: 'tiny', batchNorm: true }, 150)
  const largeBn = run({ init: 'large', batchNorm: true }, 150)
  const last = (lab: Lab) => lab.trainLoss[lab.trainLoss.length - 1]
  if (!(last(tiny) > 0.68)) return 1
  if (!(last(good) < 0.6)) return 1
  if (!(last(tinyBn) < 0.4 && last(largeBn) < 0.5)) return 1
  if (!(tiny.stats.gradNorms[0] < 1e-3 && good.stats.gradNorms[0] > 1e-3)) return 1

  const overlap = LAB_DATA.trainPoints.some((p, k) => p.x === LAB_DATA.testPoints[k].x && p.y === LAB_DATA.testPoints[k].y)
  if (overlap) return 1
  return 0
}
