import { makeManyIceCreamDays, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { lineLossSurface } from '@/lib/ml/mini-batch'
import { fitLine, meanSquaredError } from '@/lib/ml/simple-line'

/** 300 days from the same cart: the "big" dataset for this lesson. */
export const MANY_DAYS = makeManyIceCreamDays(300)
export const DAY_COUNT = MANY_DAYS.length
export const BEST = fitLine(MANY_DAYS, REFERENCE_TEMPERATURE)
export const MIN_LOSS = meanSquaredError(MANY_DAYS, BEST.w, BEST.b, REFERENCE_TEMPERATURE)
export const lossAt = lineLossSurface(MANY_DAYS, REFERENCE_TEMPERATURE)

export const TEMP_DOMAIN: [number, number] = [5, 35]
export const CONES_DOMAIN: [number, number] = [0, 180]

export function formatCount(value: number) {
  return Math.round(value).toLocaleString('en-US')
}
