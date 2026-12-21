import type { MarkerShape } from '@/components/viz'
import type { OptimizerName } from '@/lib/ml/optimizers'

/** Each racer: a colour, a marker shape and a text label, so colour is never the only signal. */
export const RACER_STYLE: Record<OptimizerName, { color: string; shape: MarkerShape; label: string }> = {
  sgd: { color: 'var(--viz-class-a)', shape: 'circle', label: 'SGD' },
  momentum: { color: 'var(--viz-class-b)', shape: 'triangle', label: 'Momentum' },
  rmsprop: { color: 'var(--viz-class-c)', shape: 'square', label: 'RMSProp' },
  adam: { color: 'var(--viz-gradient)', shape: 'diamond', label: 'Adam' },
}
