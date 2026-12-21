import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { lineLossCurve } from '@/lib/ml/gradient-descent'
import { fitLine } from '@/lib/ml/simple-line'

/** The ice-cream loss as w changes, with b held at its best value. */
export const BEST = fitLine(ICE_CREAM_POINTS, REFERENCE_TEMPERATURE)
export const LOSS_BY_W = lineLossCurve(ICE_CREAM_POINTS, 'w', BEST.b, REFERENCE_TEMPERATURE)
export const W_DOMAIN: [number, number] = [-4, 12]
