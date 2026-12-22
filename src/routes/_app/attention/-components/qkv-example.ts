/** The running toy example, shared by the walkthrough and the temperature widget. */
export const WORDS = ['animal', 'street', 'tired'] as const
export const QUERY = [2, 0.5]
export const KEYS = [
  [2, 0],
  [0, 2],
  [1, 1],
]
export const VALUES = [
  [1, 0],
  [0, 1],
  [0.5, 0.5],
]

/** Short number: up to `digits` decimals, no trailing zeros. */
export function fmt(value: number, digits = 2) {
  return String(Number(value.toFixed(digits)))
}
