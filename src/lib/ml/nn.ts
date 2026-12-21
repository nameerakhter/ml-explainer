/**
 * A tiny multilayer perceptron in plain TypeScript. No ML libraries.
 *
 * - Fully connected layers. Hidden layers share one activation. The output layer is sigmoid,
 *   trained with binary cross-entropy (the log loss from logistic regression), or linear with
 *   half squared error for regression.
 * - Optional batch normalization (before the activation) and inverted dropout on hidden layers.
 * - All trainable numbers live in one flat `params` array, and `backward` returns a `grads`
 *   array with the same layout, so any optimizer from `optimizers.ts` can update them.
 */

import { ACTIVATIONS, sigmoid, type ActivationName } from './activations'
import { createOptimizer, optimizerStep, type OptimizerConfig, type OptimizerState } from './optimizers'
import { createRng, gaussian, type Rng } from './random'

export type HiddenActivation = Exclude<ActivationName, 'step'>

export type NetworkConfig = {
  /** Layer sizes from input to output, e.g. `[2, 4, 1]`. */
  sizes: number[]
  /** Activation used by every hidden layer. */
  activation: HiddenActivation
  /** Normalize each hidden layer's pre-activations over the batch. */
  batchNorm?: boolean
  /** Probability of switching off each hidden unit during training (0 = off). */
  dropout?: number
  /**
   * Output layer: 'sigmoid' (default) gives probabilities trained with binary cross-entropy;
   * 'linear' gives raw numbers trained with half mean squared error (regression).
   */
  output?: 'sigmoid' | 'linear'
}

export type LayerLayout = {
  nIn: number
  nOut: number
  /** Offset of the weights in `params`. Row-major: weight from input i to unit j is at `w + j * nIn + i`. */
  w: number
  /** Offset of the biases in `params`. */
  b: number
  /** Offsets of batch-norm scale and shift, or -1 when batch norm is off for this layer. */
  gamma: number
  beta: number
  isOutput: boolean
}

export type Network = {
  config: NetworkConfig
  layers: LayerLayout[]
  params: Float64Array
  /** Batch-norm running statistics, used at prediction time. Empty arrays for layers without BN. */
  runningMean: Float64Array[]
  runningVar: Float64Array[]
}

const BN_EPS = 1e-5
const BN_MOMENTUM = 0.9

function usesBatchNorm(config: NetworkConfig, layerIndex: number, layerCount: number) {
  return Boolean(config.batchNorm) && layerIndex < layerCount - 1
}

/** Number of trainable numbers in a network with this config. */
export function parameterCount(config: NetworkConfig) {
  let count = 0
  const layerCount = config.sizes.length - 1
  for (let l = 0; l < layerCount; l++) {
    const nIn = config.sizes[l]
    const nOut = config.sizes[l + 1]
    count += nIn * nOut + nOut
    if (usesBatchNorm(config, l, layerCount)) count += 2 * nOut
  }
  return count
}

/**
 * Create a network with random weights.
 * Weights are drawn from a normal distribution with std `initScale * gain / sqrt(nIn)`,
 * where gain is √2 for ReLU/GELU (He init) and 1 otherwise (LeCun/Xavier-style).
 * `initScale = 1` is the "good" default; lesson 6 moves it to show bad initialization.
 */
export function createNetwork(config: NetworkConfig, rng: Rng, initScale = 1): Network {
  const layerCount = config.sizes.length - 1
  const layers: LayerLayout[] = []
  let offset = 0
  for (let l = 0; l < layerCount; l++) {
    const nIn = config.sizes[l]
    const nOut = config.sizes[l + 1]
    const w = offset
    offset += nIn * nOut
    const b = offset
    offset += nOut
    let gamma = -1
    let beta = -1
    if (usesBatchNorm(config, l, layerCount)) {
      gamma = offset
      offset += nOut
      beta = offset
      offset += nOut
    }
    layers.push({ nIn, nOut, w, b, gamma, beta, isOutput: l === layerCount - 1 })
  }

  const params = new Float64Array(offset)
  const reluLike = config.activation === 'relu' || config.activation === 'gelu'
  for (const layer of layers) {
    const gain = !layer.isOutput && reluLike ? Math.SQRT2 : 1
    const std = (initScale * gain) / Math.sqrt(layer.nIn)
    for (let k = 0; k < layer.nIn * layer.nOut; k++) {
      params[layer.w + k] = gaussian(rng) * std
    }
    if (layer.gamma >= 0) {
      params.fill(1, layer.gamma, layer.gamma + layer.nOut)
    }
  }

  return {
    config,
    layers,
    params,
    runningMean: layers.map((layer) => (layer.gamma >= 0 ? new Float64Array(layer.nOut) : new Float64Array(0))),
    runningVar: layers.map((layer) =>
      layer.gamma >= 0 ? new Float64Array(layer.nOut).fill(1) : new Float64Array(0),
    ),
  }
}

export function cloneNetwork(net: Network): Network {
  return {
    config: net.config,
    layers: net.layers,
    params: Float64Array.from(net.params),
    runningMean: net.runningMean.map((m) => Float64Array.from(m)),
    runningVar: net.runningVar.map((v) => Float64Array.from(v)),
  }
}

export function getWeight(net: Network, layerIndex: number, from: number, to: number) {
  const layer = net.layers[layerIndex]
  return net.params[layer.w + to * layer.nIn + from]
}

export function getBias(net: Network, layerIndex: number, unit: number) {
  return net.params[net.layers[layerIndex].b + unit]
}

export type LayerCache = {
  /** Input to this layer, N × nIn. */
  input: Float64Array
  /** Weighted sum W·input + b, N × nOut. */
  z: Float64Array
  /** Normalized z (batch norm only), N × nOut. */
  zhat: Float64Array | null
  /** 1 / sqrt(var + eps) per unit (batch norm only). */
  invStd: Float64Array | null
  /** Value fed to the activation: z, or gamma·zhat + beta with batch norm. N × nOut. */
  pre: Float64Array
  /** Activation output before dropout, N × nOut. */
  act: Float64Array
  /** Dropout multipliers (0 or 1/(1-p)), N × nOut, or null. */
  mask: Float64Array | null
  /** What the next layer sees, N × nOut. */
  out: Float64Array
}

export type ForwardCache = {
  n: number
  layers: LayerCache[]
  /** Output probabilities, N × nOutput. */
  output: Float64Array
}

export type ForwardOptions = {
  /** Training mode: batch statistics for batch norm, and dropout on. */
  training: boolean
  /** Random source for dropout masks. Required when training with dropout. */
  rng?: Rng
  /** Update batch-norm running statistics (default: same as `training`). */
  updateStats?: boolean
}

/** Run a batch of inputs through the network. `inputs` is a list of points (each of length nIn). */
export function forward(net: Network, inputs: ArrayLike<number>[], options: ForwardOptions): ForwardCache {
  const n = inputs.length
  const { config, params } = net
  const act = ACTIVATIONS[config.activation]
  const dropout = config.dropout ?? 0
  const updateStats = options.updateStats ?? options.training

  let current = new Float64Array(n * config.sizes[0])
  for (let s = 0; s < n; s++) {
    for (let i = 0; i < config.sizes[0]; i++) current[s * config.sizes[0] + i] = inputs[s][i]
  }

  const caches: LayerCache[] = []
  for (let l = 0; l < net.layers.length; l++) {
    const layer = net.layers[l]
    const { nIn, nOut } = layer
    const z = new Float64Array(n * nOut)
    for (let s = 0; s < n; s++) {
      for (let j = 0; j < nOut; j++) {
        let sum = params[layer.b + j]
        const row = layer.w + j * nIn
        for (let i = 0; i < nIn; i++) sum += params[row + i] * current[s * nIn + i]
        z[s * nOut + j] = sum
      }
    }

    let zhat: Float64Array | null = null
    let invStd: Float64Array | null = null
    let pre = z
    if (layer.gamma >= 0) {
      zhat = new Float64Array(n * nOut)
      invStd = new Float64Array(nOut)
      pre = new Float64Array(n * nOut)
      for (let j = 0; j < nOut; j++) {
        let mean: number
        let variance: number
        if (options.training) {
          mean = 0
          for (let s = 0; s < n; s++) mean += z[s * nOut + j]
          mean /= n
          variance = 0
          for (let s = 0; s < n; s++) variance += (z[s * nOut + j] - mean) ** 2
          variance /= n
          if (updateStats) {
            net.runningMean[l][j] = BN_MOMENTUM * net.runningMean[l][j] + (1 - BN_MOMENTUM) * mean
            net.runningVar[l][j] = BN_MOMENTUM * net.runningVar[l][j] + (1 - BN_MOMENTUM) * variance
          }
        } else {
          mean = net.runningMean[l][j]
          variance = net.runningVar[l][j]
        }
        const inv = 1 / Math.sqrt(variance + BN_EPS)
        invStd[j] = inv
        const gamma = params[layer.gamma + j]
        const beta = params[layer.beta + j]
        for (let s = 0; s < n; s++) {
          const k = s * nOut + j
          zhat[k] = (z[k] - mean) * inv
          pre[k] = gamma * zhat[k] + beta
        }
      }
    }

    const a = new Float64Array(n * nOut)
    if (layer.isOutput) {
      const linearOutput = config.output === 'linear'
      for (let k = 0; k < a.length; k++) a[k] = linearOutput ? pre[k] : sigmoid(pre[k])
    } else {
      for (let k = 0; k < a.length; k++) a[k] = act.f(pre[k])
    }

    let mask: Float64Array | null = null
    let out = a
    if (!layer.isOutput && options.training && dropout > 0) {
      if (!options.rng) throw new Error('forward: dropout in training mode needs an rng')
      mask = new Float64Array(n * nOut)
      out = new Float64Array(n * nOut)
      const keep = 1 - dropout
      for (let k = 0; k < a.length; k++) {
        mask[k] = options.rng() < keep ? 1 / keep : 0
        out[k] = a[k] * mask[k]
      }
    }

    caches.push({ input: current, z, zhat, invStd, pre, act: a, mask, out })
    current = out
  }

  return { n, layers: caches, output: current }
}

/** Probability of class 1 for one point (prediction mode). */
export function predict(net: Network, x: ArrayLike<number>): number {
  return forward(net, [x], { training: false }).output[0]
}

/** Predictions for many points at once (prediction mode). Output has one probability per point. */
export function predictMany(net: Network, points: ArrayLike<number>[]): Float64Array {
  const cache = forward(net, points, { training: false })
  const nOut = net.layers[net.layers.length - 1].nOut
  if (nOut === 1) return cache.output
  const result = new Float64Array(points.length)
  for (let s = 0; s < points.length; s++) result[s] = cache.output[s * nOut]
  return result
}

/** Per-layer activations for one point, input first. Used to light up network diagrams. */
export function activationsFor(net: Network, x: ArrayLike<number>): number[][] {
  const cache = forward(net, [x], { training: false })
  return [Array.from(x), ...cache.layers.map((layer) => Array.from(layer.act))]
}

/** Binary cross-entropy for one probability. Clamped so the loss stays finite. */
export function binaryCrossEntropy(p: number, y: number) {
  const q = Math.min(Math.max(p, 1e-12), 1 - 1e-12)
  return -(y * Math.log(q) + (1 - y) * Math.log(1 - q))
}

/**
 * Mean loss of a forward pass against targets (N × nOut, flattened):
 * binary cross-entropy for a sigmoid output, ½·(ŷ − y)² for a linear output.
 */
export function lossFromCache(cache: ForwardCache, targets: ArrayLike<number>, output: NetworkConfig['output'] = 'sigmoid') {
  let total = 0
  for (let k = 0; k < cache.output.length; k++) {
    total +=
      output === 'linear'
        ? 0.5 * (cache.output[k] - targets[k]) ** 2
        : binaryCrossEntropy(cache.output[k], targets[k])
  }
  return total / cache.n
}

export type BackwardResult = {
  loss: number
  /** Same layout as `net.params`. */
  grads: Float64Array
  /** Size (L2 norm) of each layer's weight gradient, input side first. */
  layerGradNorms: number[]
}

/**
 * Backpropagation. Returns the gradient of the mean loss with respect to every parameter.
 * `targets` holds N × nOut labels (0 or 1), flattened.
 */
export function backward(net: Network, cache: ForwardCache, targets: ArrayLike<number>): BackwardResult {
  const { n } = cache
  const { params } = net
  const act = ACTIVATIONS[net.config.activation]
  const grads = new Float64Array(params.length)
  const layerGradNorms = new Array<number>(net.layers.length).fill(0)

  // Sigmoid + cross-entropy and linear + half squared error share the same form: dL/dz = (ŷ − y) / N.
  const last = cache.layers[cache.layers.length - 1]
  let dPre = new Float64Array(last.pre.length)
  for (let k = 0; k < dPre.length; k++) dPre[k] = (cache.output[k] - targets[k]) / n

  for (let l = net.layers.length - 1; l >= 0; l--) {
    const layer = net.layers[l]
    const c = cache.layers[l]
    const { nIn, nOut } = layer

    // From dL/d(pre) to dL/dz (undo batch norm when present).
    let dz = dPre
    if (layer.gamma >= 0 && c.zhat && c.invStd) {
      dz = new Float64Array(n * nOut)
      for (let j = 0; j < nOut; j++) {
        const gamma = params[layer.gamma + j]
        let sumD = 0
        let sumDZhat = 0
        let dGamma = 0
        let dBeta = 0
        for (let s = 0; s < n; s++) {
          const k = s * nOut + j
          const dZhat = dPre[k] * gamma
          sumD += dZhat
          sumDZhat += dZhat * c.zhat[k]
          dGamma += dPre[k] * c.zhat[k]
          dBeta += dPre[k]
        }
        grads[layer.gamma + j] = dGamma
        grads[layer.beta + j] = dBeta
        const inv = c.invStd[j]
        for (let s = 0; s < n; s++) {
          const k = s * nOut + j
          const dZhat = dPre[k] * gamma
          dz[k] = (inv / n) * (n * dZhat - sumD - c.zhat[k] * sumDZhat)
        }
      }
    }

    // Weights, biases, and the gradient for the layer below.
    const dInput = new Float64Array(n * nIn)
    let normSq = 0
    for (let j = 0; j < nOut; j++) {
      const row = layer.w + j * nIn
      let db = 0
      for (let s = 0; s < n; s++) db += dz[s * nOut + j]
      grads[layer.b + j] = db
      for (let i = 0; i < nIn; i++) {
        let dw = 0
        for (let s = 0; s < n; s++) dw += dz[s * nOut + j] * c.input[s * nIn + i]
        grads[row + i] = dw
        normSq += dw * dw
      }
    }
    layerGradNorms[l] = Math.sqrt(normSq)
    if (l === 0) break

    for (let s = 0; s < n; s++) {
      for (let i = 0; i < nIn; i++) {
        let sum = 0
        for (let j = 0; j < nOut; j++) sum += params[layer.w + j * nIn + i] * dz[s * nOut + j]
        dInput[s * nIn + i] = sum
      }
    }

    // Through the previous hidden layer's dropout and activation.
    const below = cache.layers[l - 1]
    dPre = new Float64Array(dInput.length)
    for (let k = 0; k < dInput.length; k++) {
      const dAct = below.mask ? dInput[k] * below.mask[k] : dInput[k]
      dPre[k] = dAct * act.df(below.pre[k])
    }
  }

  return { loss: lossFromCache(cache, targets, net.config.output), grads, layerGradNorms }
}

export type Trainer = {
  net: Network
  optimizer: OptimizerState
  rng: Rng
  step: number
}

export function createTrainer(net: Network, optimizer: OptimizerConfig, seed = 1): Trainer {
  return { net, optimizer: createOptimizer(optimizer, net.params.length), rng: createRng(seed), step: 0 }
}

/** One gradient step on a batch. Mutates `trainer.net.params`. */
export function trainStep(trainer: Trainer, inputs: ArrayLike<number>[], targets: ArrayLike<number>) {
  const cache = forward(trainer.net, inputs, { training: true, rng: trainer.rng })
  const result = backward(trainer.net, cache, targets)
  optimizerStep(trainer.optimizer, trainer.net.params, result.grads)
  trainer.step++
  return result
}

/** Mean loss and accuracy in prediction mode. */
export function evaluate(net: Network, inputs: ArrayLike<number>[], targets: ArrayLike<number>) {
  if (inputs.length === 0) return { loss: 0, accuracy: 0 }
  const cache = forward(net, inputs, { training: false })
  let correct = 0
  for (let k = 0; k < cache.output.length; k++) {
    if ((cache.output[k] >= 0.5 ? 1 : 0) === targets[k]) correct++
  }
  return { loss: lossFromCache(cache, targets, net.config.output), accuracy: correct / cache.output.length }
}

/**
 * Numeric gradient check: compares `backward` with finite differences
 * (L(θ+ε) − L(θ−ε)) / 2ε for every parameter. Returns the worst relative error.
 * A correct backward pass gives errors around 1e-7 or smaller.
 */
export function gradientCheck(
  net: Network,
  inputs: ArrayLike<number>[],
  targets: ArrayLike<number>,
  epsilon = 1e-5,
  seed = 7,
) {
  const lossAt = () => {
    const cache = forward(net, inputs, { training: true, rng: createRng(seed), updateStats: false })
    return lossFromCache(cache, targets, net.config.output)
  }
  const cache = forward(net, inputs, { training: true, rng: createRng(seed), updateStats: false })
  const { grads } = backward(net, cache, targets)

  let worst = 0
  for (let k = 0; k < net.params.length; k++) {
    const original = net.params[k]
    net.params[k] = original + epsilon
    const plus = lossAt()
    net.params[k] = original - epsilon
    const minus = lossAt()
    net.params[k] = original
    const numeric = (plus - minus) / (2 * epsilon)
    const denominator = Math.max(1e-6, Math.abs(numeric) + Math.abs(grads[k]))
    worst = Math.max(worst, Math.abs(numeric - grads[k]) / denominator)
  }
  return worst
}
