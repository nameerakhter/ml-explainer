/** Small, pure pieces of a transformer, used by the transformers lesson. */

import { createRandom } from './seeded-random'

/* ---------------------------------- Add & norm ---------------------------------- */

/** Layer norm without the learned scale and shift: mean 0, spread (standard deviation) 1. */
export function layerNorm(values: readonly number[], epsilon = 1e-9) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length
  const sd = Math.sqrt(variance + epsilon)
  return values.map((v) => (v - mean) / sd)
}

/* ------------------------------- Positional encoding ------------------------------ */

/** Sinusoidal encoding from "Attention Is All You Need" (2017). Even slots use sine, odd slots cosine. */
export function positionalEncoding(position: number, size: number) {
  return Array.from({ length: size }, (_, dim) => {
    const angle = position * positionalFrequency(dim, size)
    return dim % 2 === 0 ? Math.sin(angle) : Math.cos(angle)
  })
}

/** Radians per position for one slot. Slots 0,1 are fastest; later pairs turn more slowly. */
export function positionalFrequency(dim: number, size: number) {
  return 1 / 10000 ** ((2 * Math.floor(dim / 2)) / size)
}

export function distance(a: readonly number[], b: readonly number[]) {
  return Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0))
}

/* ----------------------------------- Causal mask ---------------------------------- */

/** May the word at `row` look at the word at `col`? With the mask: only itself and earlier words. */
export function canSee(row: number, col: number, masked: boolean) {
  return !masked || col <= row
}

/** Attention shares when every visible word gets the same score (a made-up, simplest case). */
export function equalShares(row: number, length: number, masked: boolean) {
  const visible = masked ? row + 1 : length
  return Array.from({ length }, (_, col) => (canSee(row, col, masked) ? 1 / visible : 0))
}

/* ------------------------------- Tiny language model ------------------------------ */

export const END_TOKEN = '.'

/** The whole "training data" of the toy model. */
export const CORPUS = [
  'the cat sat on the mat .',
  'the cat sat on the sofa .',
  'the cat ate the fish .',
  'the cat saw the dog .',
  'the dog sat on the mat .',
  'the dog ate the bone .',
  'the dog saw the cat .',
  'the dog ran to the park .',
  'a cat sat on a chair .',
  'a dog ran to the cat .',
] as const

export type Prediction = { token: string; count: number; probability: number }

/** Count which word follows each word in the corpus. This counting is the whole "training". */
export function countBigrams(sentences: readonly string[]) {
  const counts = new Map<string, Map<string, number>>()
  for (const sentence of sentences) {
    const words = sentence.split(' ')
    for (let i = 0; i + 1 < words.length; i++) {
      const next = counts.get(words[i]) ?? new Map<string, number>()
      next.set(words[i + 1], (next.get(words[i + 1]) ?? 0) + 1)
      counts.set(words[i], next)
    }
  }
  return counts
}

const BIGRAMS = countBigrams(CORPUS)

/** Possible next tokens after `token`, most likely first. Empty after the end token. */
export function predictNext(token: string): Prediction[] {
  const next = BIGRAMS.get(token)
  if (!next) return []
  const total = [...next.values()].reduce((a, b) => a + b, 0)
  return [...next]
    .map(([word, count]) => ({ token: word, count, probability: count / total }))
    .sort((a, b) => b.probability - a.probability || a.token.localeCompare(b.token))
}

/**
 * Reshape probabilities with temperature T: softmax(log p / T), the same as p^(1/T) rescaled.
 * T below 1 sharpens, T above 1 flattens. T = 1 changes nothing.
 */
export function applyTemperature(probabilities: readonly number[], temperature: number) {
  const max = Math.max(...probabilities)
  // Divide by the largest value first so tiny temperatures do not underflow to all zeros.
  const powered = probabilities.map((p) => (p / max) ** (1 / temperature))
  const total = powered.reduce((a, b) => a + b, 0)
  return powered.map((p) => p / total)
}

/** Pick an index by its probability, using a random number `r` in [0, 1). */
export function sampleIndex(probabilities: readonly number[], r: number) {
  let sum = 0
  for (let i = 0; i < probabilities.length; i++) {
    sum += probabilities[i]
    if (r < sum) return i
  }
  return probabilities.length - 1
}

/** Sample one more token and add it to the text. Same seed and text give the same choice. */
export function generateStep(tokens: readonly string[], temperature: number, seed: number) {
  const options = predictNext(tokens[tokens.length - 1])
  if (options.length === 0) return [...tokens]
  const probabilities = applyTemperature(
    options.map((o) => o.probability),
    temperature,
  )
  const r = createRandom(seed * 1009 + tokens.length).next()
  return [...tokens, options[sampleIndex(probabilities, r)].token]
}
