/**
 * A TOY embedding: 20 words with 2D vectors placed by hand. Nothing here was learned.
 * Real embeddings are learned from text and have hundreds or thousands of numbers per word.
 *
 * The layout is chosen so that similar words point in similar directions from the origin,
 * and so that "female", "royal" and "young" are roughly the same step everywhere.
 */

export type WordGroup = 'people' | 'animals' | 'fruit' | 'vehicles'

export type WordVector = {
  word: string
  group: WordGroup
  vector: [number, number]
}

export const WORDS: WordVector[] = [
  { word: 'man', group: 'people', vector: [-4, 4.6] },
  { word: 'woman', group: 'people', vector: [1.6, 4.8] },
  { word: 'boy', group: 'people', vector: [-5.2, 3.4] },
  { word: 'girl', group: 'people', vector: [0.4, 3.6] },
  { word: 'king', group: 'people', vector: [-3.6, 8.6] },
  { word: 'queen', group: 'people', vector: [2.2, 8.8] },
  { word: 'prince', group: 'people', vector: [-4.8, 7.4] },
  { word: 'princess', group: 'people', vector: [0.8, 7.6] },
  { word: 'dog', group: 'animals', vector: [-8, -2] },
  { word: 'puppy', group: 'animals', vector: [-8.5, -0.4] },
  { word: 'cat', group: 'animals', vector: [-6, -5] },
  { word: 'kitten', group: 'animals', vector: [-6.6, -3.4] },
  { word: 'lion', group: 'animals', vector: [-4.8, -6.8] },
  { word: 'apple', group: 'fruit', vector: [6, -4] },
  { word: 'banana', group: 'fruit', vector: [7.6, -3] },
  { word: 'mango', group: 'fruit', vector: [7.2, -5.2] },
  { word: 'car', group: 'vehicles', vector: [1, -8] },
  { word: 'bus', group: 'vehicles', vector: [2.6, -7.4] },
  { word: 'truck', group: 'vehicles', vector: [0.6, -9.2] },
  { word: 'bike', group: 'vehicles', vector: [-0.8, -7] },
]

export function getWord(word: string) {
  const found = WORDS.find((item) => item.word === word)
  if (!found) throw new Error(`Unknown word: ${word}`)
  return found
}
