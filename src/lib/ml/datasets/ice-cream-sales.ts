/**
 * Running example for the "Will it work on new data?" track:
 * a beach ice-cream stand predicting cups sold from the day's temperature.
 * Sales rise with heat, peak near 32 °C, then dip on the hottest days (people stay indoors).
 * All data is synthetic and seeded, so every reader sees the same numbers.
 */

import { gaussian, seededRandom } from '../evaluation'

export const TEMP_MIN = 10
export const TEMP_MAX = 38
/** Typical day-to-day noise in cups sold (standard deviation). */
export const SALES_NOISE = 30

export type SalesDay = { temp: number; sales: number }

/** The hidden "true" average sales at a temperature. Real models never see this. */
export function trueSales(temp: number): number {
  return 40 + 260 * Math.exp(-(((temp - 32) / 10) ** 2))
}

/** Map a temperature in °C to [-1, 1] for stable polynomial fitting. */
export function tempToUnit(temp: number): number {
  return (2 * (temp - TEMP_MIN)) / (TEMP_MAX - TEMP_MIN) - 1
}

export function sampleDays(count: number, seed: number, noise = SALES_NOISE): SalesDay[] {
  const rng = seededRandom(seed)
  return Array.from({ length: count }, () => {
    const temp = TEMP_MIN + rng() * (TEMP_MAX - TEMP_MIN)
    const sales = Math.max(0, trueSales(temp) + noise * gaussian(rng))
    return { temp: Math.round(temp * 100) / 100, sales: Math.round(sales) }
  })
}

/**
 * Like sampleDays, but temperatures are spread evenly (one per equal-width slot, jittered inside it),
 * so a small sample still covers the whole range.
 */
export function sampleSpreadDays(count: number, seed: number, noise = SALES_NOISE): SalesDay[] {
  const rng = seededRandom(seed)
  const span = TEMP_MAX - TEMP_MIN
  return Array.from({ length: count }, (_, i) => {
    const temp = TEMP_MIN + ((i + rng()) / count) * span
    const sales = Math.max(0, trueSales(temp) + noise * gaussian(rng))
    return { temp: Math.round(temp * 100) / 100, sales: Math.round(sales) }
  })
}

/** 40 days of records: the whole notebook in the train/test lesson. */
export const NOTEBOOK_DAYS = sampleDays(40, 7)

/** A small training set (15 days) for the overfitting and regularization lessons. */
export const SMALL_TRAIN_DAYS = sampleSpreadDays(15, 1)

/** A large, separate set of future days used as the test set. */
export const FUTURE_DAYS = sampleSpreadDays(200, 99)
