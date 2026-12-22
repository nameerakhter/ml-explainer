/**
 * Hand-set toy attention weights. They are NOT from a trained model.
 * Each row lists how strongly one word looks at the others, in any units;
 * the widget turns each row into percentages.
 */

export type Ending = 'tired' | 'wide'

export function sentenceWords(ending: Ending): string[] {
  return ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', ending]
}

export const IT_INDEX = 7
export const ANIMAL_INDEX = 1
export const STREET_INDEX = 5
export const ENDING_INDEX = 10

// Columns:     The animal didn't cross the street because it was too end. A word's own column is 0.
const ROWS: number[][] = [
  /* The     */ [0, 80, 4, 4, 2, 4, 1, 2, 1, 1, 1],
  /* animal  */ [20, 0, 15, 25, 2, 8, 4, 15, 4, 2, 5],
  /* didn't  */ [2, 25, 0, 50, 2, 10, 5, 2, 2, 1, 1],
  /* cross   */ [1, 35, 20, 0, 4, 35, 2, 1, 1, 0, 1],
  /* the     */ [2, 4, 3, 8, 0, 78, 1, 1, 1, 1, 1],
  /* street  */ [2, 10, 8, 45, 22, 0, 4, 4, 2, 1, 2],
  /* because */ [1, 8, 25, 22, 1, 6, 0, 10, 8, 4, 15],
  /* it      */ [4, 58, 3, 6, 2, 9, 3, 0, 4, 1, 10],
  /* was     */ [1, 10, 2, 2, 1, 4, 5, 40, 0, 10, 25],
  /* too     */ [1, 4, 2, 4, 1, 3, 3, 5, 12, 0, 65],
  /* tired   */ [2, 45, 4, 5, 1, 3, 6, 18, 8, 8, 0],
]

// With "wide", only the words that depend on the ending change.
const WIDE_ROWS: Record<number, number[]> = {
  [IT_INDEX]: [3, 10, 3, 9, 4, 56, 3, 0, 3, 1, 8],
  [ENDING_INDEX]: [2, 4, 4, 8, 8, 48, 5, 11, 5, 5, 0],
}

/** Shares (0–1, adding up to 1) that word `index` gives to every word. */
export function attentionRow(index: number, ending: Ending): number[] {
  const row = (ending === 'wide' ? WIDE_ROWS[index] : undefined) ?? ROWS[index]
  const total = row.reduce((sum, v) => sum + v, 0)
  return row.map((v) => v / total)
}
