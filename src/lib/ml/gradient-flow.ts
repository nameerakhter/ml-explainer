/**
 * Gradient flow through a chain of one-neuron layers, for the "vanishing gradients" teaser.
 * Layer k computes h_k = f(w·h_{k−1} + b_k). Backpropagation multiplies the gradient by
 * w·f′(z_k) at every layer, so the factor f′ decides whether the signal survives.
 */

import { ACTIVATIONS, type ActivationName } from './activations'

export type ChainResult = {
  /** Pre-activation z at each layer, first layer first. */
  z: number[]
  /** |∂L/∂z_k| relative to the last layer (last layer = 1). */
  relativeGradient: number[]
}

export function chainGradients(activation: ActivationName, depth: number, weight = 1, input = 0.5): ChainResult {
  const act = ACTIVATIONS[activation]
  const z: number[] = []
  let h = input
  for (let k = 0; k < depth; k++) {
    // Small fixed biases so ReLU units stay switched on and every run is the same.
    const b = 0.2 + 0.1 * Math.sin(k * 1.7)
    const zk = weight * h + b
    z.push(zk)
    h = act.f(zk)
  }
  const relative = new Array<number>(depth).fill(1)
  // ∂L/∂z_last is taken as 1. Going back one layer: ∂L/∂z_{k} = ∂L/∂z_{k+1} · w · f′(z_k).
  for (let k = depth - 2; k >= 0; k--) {
    relative[k] = relative[k + 1] * weight * act.df(z[k])
  }
  return { z, relativeGradient: relative.map(Math.abs) }
}
