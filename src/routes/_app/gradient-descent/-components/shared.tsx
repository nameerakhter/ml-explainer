import * as d3 from 'd3'

import { Plot } from '@/components/viz'
import { cn } from '@/lib/utils'

export type Preset = { label: string; value: number }

/** A row of buttons that set the learning rate to a named value. */
export function PresetButtons({
  presets,
  value,
  onPick,
}: {
  presets: Preset[]
  value: number
  onPick: (value: number) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Learning-rate presets">
      {presets.map((preset) => (
        <button
          key={preset.label}
          type="button"
          aria-pressed={Math.abs(value - preset.value) < 1e-9}
          onClick={() => onPick(preset.value)}
          className={cn(
            'border-border focus-visible:ring-ring/50 min-h-9 rounded-full border px-3 text-sm outline-none focus-visible:ring-3',
            Math.abs(value - preset.value) < 1e-9
              ? 'bg-primary text-primary-foreground border-primary'
              : 'hover:bg-muted',
          )}
        >
          {preset.label} <span className="tabular text-xs opacity-80">{preset.value}</span>
        </button>
      ))}
    </div>
  )
}

/** Words for each `describeLearningRate` result. */
export const BEHAVIOR_WORDS = {
  'too-small': { label: 'Too small', tone: 'text-muted-foreground' },
  'just-right': { label: 'Just right', tone: 'text-primary' },
  zigzag: { label: 'Zig-zags', tone: 'text-viz-highlight' },
  diverging: { label: 'Flies off', tone: 'text-destructive' },
  bouncing: { label: 'Bounces between valleys', tone: 'text-viz-highlight' },
} as const

export type BehaviorKey = keyof typeof BEHAVIOR_WORDS

export function formatRate(value: number) {
  return value < 0.01 ? value.toFixed(4) : value.toFixed(3)
}

/** Did the last few steps flip direction every time? */
export function isZigzag(values: number[], count = 5) {
  if (values.length < count + 2) return false
  const tail = values.slice(-(count + 1))
  const deltas = tail.slice(1).map((v, i) => v - tail[i])
  return deltas.every((d, i) => i === 0 || Math.sign(d) === -Math.sign(deltas[i - 1])) && deltas.some((d) => Math.abs(d) > 1e-3)
}

/**
 * Loss after each step, with a dashed floor at the lowest possible loss.
 * The curve is clipped, not clamped, so a diverging run climbs out of the chart
 * instead of looking like a plateau.
 */
export function LossTrace({
  values,
  floor,
  maxSteps,
  label,
}: {
  values: number[]
  floor?: number
  maxSteps: number
  label: string
}) {
  const steps = Math.max(maxSteps, values.length - 1, 10)
  const finite = values.filter(Number.isFinite)
  const top = Math.max(d3.quantile(finite, 0.98) ?? 1, floor ?? 0, 1) * 1.1
  const yDomain = d3.scaleLinear().domain([0, top]).nice().domain() as [number, number]
  const last = values[values.length - 1]

  return (
    <Plot
      label={label}
      xDomain={[0, steps]}
      yDomain={yDomain}
      xLabel="step"
      yLabel="loss"
      xTicks={5}
      yTicks={3}
      yTickFormat={d3.format('~s')}
      aspectRatio={2.6}
      minHeight={160}
      maxHeight={180}
    >
      {({ x, y, clipPath, margin, innerWidth }) => (
        <g aria-hidden="true" clipPath={clipPath}>
          {floor !== undefined ? (
            <line
              x1={margin.left}
              x2={margin.left + innerWidth}
              y1={y(floor)}
              y2={y(floor)}
              stroke="var(--viz-model)"
              strokeDasharray="4 4"
            />
          ) : null}
          {values.length > 1 ? (
            <path
              d={
                d3
                  .line<number>()
                  .defined(Number.isFinite)
                  .x((_, i) => x(i))
                  .y((v) => y(v))(values) ?? ''
              }
              fill="none"
              stroke="var(--viz-error)"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
          ) : null}
          {Number.isFinite(last) ? <circle cx={x(values.length - 1)} cy={y(last)} r={4} fill="var(--viz-error)" /> : null}
        </g>
      )}
    </Plot>
  )
}
