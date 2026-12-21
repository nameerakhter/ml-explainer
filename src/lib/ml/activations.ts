/**
 * Activation functions and their derivatives.
 * Every function takes the pre-activation z and returns a number.
 */

export type ActivationName = 'step' | 'sigmoid' | 'tanh' | 'relu' | 'gelu' | 'linear'

export type ActivationFn = {
  name: ActivationName
  label: string
  f: (z: number) => number
  /** Derivative df/dz. For `step` this is 0 everywhere (undefined at 0). */
  df: (z: number) => number
  /** Output range, used for plotting and for the lesson text. */
  range: [number, number]
}

export function sigmoid(z: number): number {
  if (z >= 0) {
    const e = Math.exp(-z)
    return 1 / (1 + e)
  }
  const e = Math.exp(z)
  return e / (1 + e)
}

const SQRT_2_OVER_PI = Math.sqrt(2 / Math.PI)

/** GELU, tanh approximation (the form used in GPT-2 and BERT). */
export function gelu(z: number): number {
  const u = SQRT_2_OVER_PI * (z + 0.044715 * z ** 3)
  return 0.5 * z * (1 + Math.tanh(u))
}

function geluDerivative(z: number): number {
  const u = SQRT_2_OVER_PI * (z + 0.044715 * z ** 3)
  const t = Math.tanh(u)
  const du = SQRT_2_OVER_PI * (1 + 3 * 0.044715 * z ** 2)
  return 0.5 * (1 + t) + 0.5 * z * (1 - t * t) * du
}

export const ACTIVATIONS: Record<ActivationName, ActivationFn> = {
  step: {
    name: 'step',
    label: 'Step',
    f: (z) => (z >= 0 ? 1 : 0),
    df: () => 0,
    range: [0, 1],
  },
  sigmoid: {
    name: 'sigmoid',
    label: 'Sigmoid',
    f: sigmoid,
    df: (z) => {
      const s = sigmoid(z)
      return s * (1 - s)
    },
    range: [0, 1],
  },
  tanh: {
    name: 'tanh',
    label: 'Tanh',
    f: Math.tanh,
    df: (z) => 1 - Math.tanh(z) ** 2,
    range: [-1, 1],
  },
  relu: {
    name: 'relu',
    label: 'ReLU',
    f: (z) => (z > 0 ? z : 0),
    df: (z) => (z > 0 ? 1 : 0),
    range: [0, Infinity],
  },
  gelu: {
    name: 'gelu',
    label: 'GELU',
    f: gelu,
    df: geluDerivative,
    range: [-0.17, Infinity],
  },
  linear: {
    name: 'linear',
    label: 'None (linear)',
    f: (z) => z,
    df: () => 1,
    range: [-Infinity, Infinity],
  },
}

/** Largest gap between `df` and a finite-difference slope, over z in [-6, 6] (skips the kinks at 0). */
export function activationDerivativeError(name: ActivationName) {
  const { f, df } = ACTIVATIONS[name]
  const h = 1e-5
  let worst = 0
  for (let z = -6; z <= 6; z += 0.173) {
    if (Math.abs(z) < 1e-3) continue
    const numeric = (f(z + h) - f(z - h)) / (2 * h)
    worst = Math.max(worst, Math.abs(numeric - df(z)))
  }
  return worst
}
