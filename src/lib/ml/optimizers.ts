/**
 * Gradient-based optimizers that update a flat parameter array in place.
 * Used by the neural network (`nn.ts`) and by the 2D optimizer race.
 */

export type OptimizerName = 'sgd' | 'momentum' | 'rmsprop' | 'adam'

export type OptimizerConfig = {
  name: OptimizerName
  /** Learning rate (step size). */
  lr: number
  /** Momentum β (momentum), or β₁ (Adam). Default 0.9. */
  beta1?: number
  /** Decay ρ for the squared-gradient average (RMSProp), or β₂ (Adam). Default 0.999 for Adam, 0.9 for RMSProp. */
  beta2?: number
  /** Small number that avoids division by zero. Default 1e-8. */
  eps?: number
}

export type OptimizerState = {
  config: OptimizerConfig
  /** Steps taken so far. */
  t: number
  /** Velocity (momentum) or first moment (Adam). */
  m: Float64Array
  /** Running average of squared gradients (RMSProp, Adam). */
  v: Float64Array
}

export const OPTIMIZER_LABELS: Record<OptimizerName, string> = {
  sgd: 'SGD',
  momentum: 'Momentum',
  rmsprop: 'RMSProp',
  adam: 'Adam',
}

export function createOptimizer(config: OptimizerConfig, size: number): OptimizerState {
  return { config, t: 0, m: new Float64Array(size), v: new Float64Array(size) }
}

/**
 * One update. `params` is changed in place.
 * - SGD:       θ ← θ − η·g
 * - Momentum:  m ← β·m + g;               θ ← θ − η·m
 * - RMSProp:   v ← ρ·v + (1−ρ)·g²;        θ ← θ − η·g / (√v + ε)
 * - Adam:      m ← β₁·m + (1−β₁)·g;  v ← β₂·v + (1−β₂)·g²;
 *              m̂ = m/(1−β₁ᵗ);  v̂ = v/(1−β₂ᵗ);  θ ← θ − η·m̂ / (√v̂ + ε)
 */
export function optimizerStep(state: OptimizerState, params: Float64Array, grads: ArrayLike<number>) {
  const { config, m, v } = state
  const lr = config.lr
  const eps = config.eps ?? 1e-8
  state.t++
  switch (config.name) {
    case 'sgd': {
      for (let k = 0; k < params.length; k++) params[k] -= lr * grads[k]
      return
    }
    case 'momentum': {
      const beta = config.beta1 ?? 0.9
      for (let k = 0; k < params.length; k++) {
        m[k] = beta * m[k] + grads[k]
        params[k] -= lr * m[k]
      }
      return
    }
    case 'rmsprop': {
      const rho = config.beta2 ?? 0.9
      for (let k = 0; k < params.length; k++) {
        v[k] = rho * v[k] + (1 - rho) * grads[k] * grads[k]
        params[k] -= (lr * grads[k]) / (Math.sqrt(v[k]) + eps)
      }
      return
    }
    case 'adam': {
      const beta1 = config.beta1 ?? 0.9
      const beta2 = config.beta2 ?? 0.999
      const correction1 = 1 - beta1 ** state.t
      const correction2 = 1 - beta2 ** state.t
      for (let k = 0; k < params.length; k++) {
        m[k] = beta1 * m[k] + (1 - beta1) * grads[k]
        v[k] = beta2 * v[k] + (1 - beta2) * grads[k] * grads[k]
        const mHat = m[k] / correction1
        const vHat = v[k] / correction2
        params[k] -= (lr * mHat) / (Math.sqrt(vHat) + eps)
      }
      return
    }
  }
}
