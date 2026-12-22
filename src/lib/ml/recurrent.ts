/**
 * Tiny recurrent networks for the `recurrent-networks` lesson. Pure functions only.
 * The weights are random but seeded, so every visit shows the same numbers.
 * They are not trained: they show the mechanics, not a useful model.
 */
import { createRandom } from '@/lib/ml/seeded-random'

export const VOCABULARY = ['dog', 'bites', 'man'] as const
export type Word = (typeof VOCABULARY)[number]

export const HIDDEN_SIZE = 3

export type RnnCell = {
  /** Input → hidden weights, [hidden][vocabulary]. */
  inputWeights: number[][]
  /** Previous hidden → hidden weights, [hidden][hidden]. */
  stateWeights: number[][]
  bias: number[]
}

export function createRnnCell(seed: number): RnnCell {
  const random = createRandom(seed)
  const matrix = (rows: number, cols: number, sd: number) =>
    Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => Math.round(random.normal(0, sd) * 10) / 10),
    )
  return {
    inputWeights: matrix(HIDDEN_SIZE, VOCABULARY.length, 0.9),
    stateWeights: matrix(HIDDEN_SIZE, HIDDEN_SIZE, 0.6),
    bias: matrix(HIDDEN_SIZE, 1, 0.2).map((row) => row[0]),
  }
}

export const DEMO_CELL = createRnnCell(7)

/** One-hot vector: 1 at the word's position, 0 elsewhere. */
export function oneHot(word: Word): number[] {
  return VOCABULARY.map((entry) => (entry === word ? 1 : 0))
}

const dot = (a: number[], b: number[]) => a.reduce((sum, v, i) => sum + v * b[i], 0)

/** new state = tanh(W_x · word + W_h · old state + bias) */
export function rnnStep(cell: RnnCell, word: Word, state: number[]): number[] {
  const x = oneHot(word)
  return cell.bias.map((b, i) =>
    Math.tanh(dot(cell.inputWeights[i], x) + dot(cell.stateWeights[i], state) + b),
  )
}

/** Hidden states after each word. Entry 0 is the empty starting state (all zeros). */
export function runRnn(cell: RnnCell, words: readonly Word[]): number[][] {
  const states = [Array.from({ length: HIDDEN_SIZE }, () => 0)]
  for (const word of words) states.push(rnnStep(cell, word, states[states.length - 1]))
  return states
}

/** Largest gap between two state vectors, entry by entry. */
export function stateGap(a: number[], b: number[]) {
  return Math.max(...a.map((v, i) => Math.abs(v - b[i])))
}

/* ---- Memory fading: a one-number RNN, h_t = tanh(w · h_{t−1} + x_t). ---- */

/** Only the first word carries a signal. The later words are silent (x = 0). */
function fadeStates(weight: number, inputs: number[]): number[] {
  const states: number[] = []
  let h = 0
  for (const x of inputs) {
    h = Math.tanh(weight * h + x)
    states.push(h)
  }
  return states
}

const fadeInputs = (length: number) => Array.from({ length }, (_, i) => (i === 0 ? 1 : 0))

/**
 * `influence[k]` = ∂(final state) / ∂(input k), computed by backpropagation through time:
 * start at the last step and multiply one local slope per step going back.
 */
export function fadeRun(weight: number, length: number) {
  const states = fadeStates(weight, fadeInputs(length))
  const influence = Array.from({ length }, () => 0)
  let blame = 1
  for (let t = length - 1; t >= 0; t--) {
    const slope = 1 - states[t] ** 2
    influence[t] = blame * slope
    blame = influence[t] * weight
  }
  return { states, influence }
}

/** Development check: `fadeRun` influence against a numeric nudge. */
export function fadeGradientError(weight: number, length: number) {
  const eps = 1e-6
  const { influence } = fadeRun(weight, length)
  const final = (inputs: number[]) => fadeStates(weight, inputs)[length - 1]
  return Math.max(
    ...influence.map((value, k) => {
      const nudge = (by: number) => fadeInputs(length).map((x, i) => (i === k ? x + by : x))
      return Math.abs((final(nudge(eps)) - final(nudge(-eps))) / (2 * eps) - value)
    }),
  )
}

/* ---- Gates: one memory number with a keep gate and a write gate. ---- */

/** Words after "The keys". Singular nouns push the memory towards "singular" (−1). */
export const FILLER_WORDS = [
  'by', 'the', 'door', 'near', 'the', 'big', 'red', 'box', 'on', 'the',
  'old', 'table', 'in', 'the', 'back', 'of', 'the', 'little', 'blue', 'house',
] as const

const SINGULAR_NOUNS = new Set<string>(['door', 'box', 'table', 'back', 'house'])

/** What each filler word would like to write into the memory. */
export function fillerCandidate(word: string) {
  return SINGULAR_NOUNS.has(word) ? -1 : 0
}

/**
 * Memory after "keys" is +1 (plural). Then, for each filler word:
 * memory = keep · memory + write · candidate. Returns the value after every word.
 */
export function runGatedMemory(keep: number, write: number, fillerCount: number): number[] {
  const trace = [1]
  for (const word of FILLER_WORDS.slice(0, fillerCount)) {
    trace.push(keep * trace[trace.length - 1] + write * fillerCandidate(word))
  }
  return trace
}
