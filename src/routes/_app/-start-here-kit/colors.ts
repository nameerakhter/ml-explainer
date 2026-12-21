/**
 * Semantic colors for the "Start here" widgets.
 * Each one prefers the new `--viz-*` token and falls back to the current `--ml-*` token,
 * so the widgets pick up the redesign palette as soon as it lands.
 */
export const VIZ = {
  data: 'var(--viz-data, var(--ml-class-0))',
  model: 'var(--viz-model, var(--ml-regression-line))',
  error: 'var(--viz-error, var(--ml-residual))',
  gradient: 'var(--viz-gradient, var(--ml-support-vector))',
  highlight: 'var(--viz-highlight, var(--ml-margin))',
  classA: 'var(--viz-class-a, var(--ml-class-0))',
  classB: 'var(--viz-class-b, var(--ml-class-1))',
  ball: 'var(--viz-class-b, var(--ml-class-1))',
  grid: 'var(--viz-grid, var(--border))',
  axis: 'var(--viz-axis, var(--ml-axis))',
} as const
