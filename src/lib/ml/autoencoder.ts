/**
 * Small autoencoders built on the MLP core in `nn.ts`. The layer in the middle of the network
 * is the code. Everything is seeded, so every visit gives the same trained networks.
 */

import { sigmoid } from './activations'
import { TRAINING_ICONS } from './datasets/pixel-icons'
import { createNetwork, createTrainer, forward, trainStep, type Network } from './nn'
import { createRng, type Rng } from './random'

export const CODE_SIZES = [1, 2, 4, 8] as const
export type CodeSize = (typeof CODE_SIZES)[number]

export type TrainOptions = {
  /** Size of the layer between input and code, and between code and output. 0 = none. */
  hidden: number
  steps: number
  lr: number
  seed: number
  /** Share of input pixels flipped while training. 0 = a plain autoencoder. */
  flip?: number
  /** Noisy copies of every picture per step (only when `flip` > 0). */
  copies?: number
}

/** Flip each pixel (0 ↔ 1) with probability `share`. */
export function flipPixels(pixels: number[], share: number, rng: Rng): number[] {
  return pixels.map((v) => (rng() < share ? 1 - v : v))
}

/** Train a network to output its (clean) input. */
export function trainAutoencoder(pictures: number[][], codeSize: number, options: TrainOptions): Network {
  const { hidden, steps, lr, seed, flip = 0, copies = 1 } = options
  const n = pictures[0].length
  const sizes = hidden > 0 ? [n, hidden, codeSize, hidden, n] : [n, codeSize, n]
  const net = createNetwork({ sizes, activation: 'tanh' }, createRng(seed))
  const trainer = createTrainer(net, { name: 'adam', lr }, seed)
  const noise = createRng(seed + 1)

  const clean = flip > 0 ? Array.from({ length: copies }, () => pictures).flat() : pictures
  const targets = clean.flat()
  for (let step = 0; step < steps; step++) {
    const inputs = flip > 0 ? clean.map((p) => flipPixels(p, flip, noise)) : clean
    trainStep(trainer, inputs, targets)
  }
  return net
}

/** Index of the code layer among the network's weight layers. */
function codeLayerIndex(net: Network) {
  return net.layers.length / 2 - 1
}

export type AutoencoderRun = { code: number[]; output: number[] }

/** Picture → code → rebuilt picture. */
export function run(net: Network, pixels: number[]): AutoencoderRun {
  const cache = forward(net, [pixels], { training: false })
  return {
    code: Array.from(cache.layers[codeLayerIndex(net)].act),
    output: Array.from(cache.output),
  }
}

/** Run only the second half of the network: code → picture. */
export function decode(net: Network, code: number[]): number[] {
  let current = code
  for (let l = codeLayerIndex(net) + 1; l < net.layers.length; l++) {
    const layer = net.layers[l]
    const next = new Array<number>(layer.nOut)
    for (let j = 0; j < layer.nOut; j++) {
      let sum = net.params[layer.b + j]
      for (let i = 0; i < layer.nIn; i++) sum += net.params[layer.w + j * layer.nIn + i] * current[i]
      next[j] = layer.isOutput ? sigmoid(sum) : Math.tanh(sum)
    }
    current = next
  }
  return current
}

/** Mean squared error between two pictures: the average of (difference)² over all pixels. */
export function meanSquaredError(a: number[], b: number[]) {
  return a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0) / a.length
}

/** Run `make` once, on first use, and keep the result. */
function once<T>(make: () => T): () => T {
  let value: T | undefined
  return () => (value ??= make())
}

const PICTURES = TRAINING_ICONS.map((icon) => icon.pixels)

/** One-layer encoder and decoder (64 → k → 64), one network per code size. */
export const getBottleneckModels = once(
  () =>
    Object.fromEntries(
      CODE_SIZES.map((k) => [k, trainAutoencoder(PICTURES, k, { hidden: 0, steps: 800, lr: 0.03, seed: 3 })]),
    ) as Record<CodeSize, Network>,
)

/** 64 → 16 → 2 → 16 → 64, so every code is a point on a flat map. */
export const getLatentModel = once(() =>
  trainAutoencoder(PICTURES, 2, { hidden: 16, steps: 500, lr: 0.02, seed: 5 }),
)

const DENOISER_SHAPE = { hidden: 32, steps: 600, lr: 0.02, seed: 3 }

/** Two 64 → 32 → 8 → 32 → 64 networks that differ only in the noise added during training. */
export const getDenoisingModels = once(() => ({
  plain: trainAutoencoder(PICTURES, 8, DENOISER_SHAPE),
  denoiser: trainAutoencoder(PICTURES, 8, { ...DENOISER_SHAPE, flip: 0.15, copies: 4 }),
}))
