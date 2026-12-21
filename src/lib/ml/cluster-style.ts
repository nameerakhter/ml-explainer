/**
 * How to draw cluster number `i`: a color token and a marker shape.
 * Color is never the only signal, so every cluster also has its own shape.
 * Pure data: draw it with `DataPoint` / `Legend` from `@/components/viz`.
 */
import type { MarkerShape } from '@/components/viz'

/** Cluster colors from the `--viz-*` tokens. */
const CLUSTER_COLORS = [
  'var(--viz-class-a)',
  'var(--viz-class-b)',
  'var(--viz-class-c)',
  'var(--viz-gradient)',
  'var(--viz-highlight)',
  'var(--viz-model)',
] as const

const CLUSTER_SHAPES: MarkerShape[] = [
  'circle',
  'square',
  'triangle',
  'diamond',
  'cross',
  'circle',
]

export const CLUSTER_NAMES = ['blue', 'orange', 'green', 'purple', 'yellow', 'teal']

/** Color for points that belong to no cluster (yet), or noise. */
export const UNASSIGNED_COLOR = 'var(--viz-axis)'

export function clusterColor(cluster: number) {
  if (cluster < 0) return UNASSIGNED_COLOR
  return CLUSTER_COLORS[cluster % CLUSTER_COLORS.length]
}

export function clusterShape(cluster: number): MarkerShape {
  if (cluster < 0) return 'circle'
  return CLUSTER_SHAPES[cluster % CLUSTER_SHAPES.length]
}

export function clusterName(cluster: number) {
  return cluster < 0 ? 'gray' : CLUSTER_NAMES[cluster % CLUSTER_NAMES.length]
}
