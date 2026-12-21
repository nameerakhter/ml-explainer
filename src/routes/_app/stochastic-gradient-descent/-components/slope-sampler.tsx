import { useState } from 'react'

import { BatchSizePicker } from './batch-size-picker'
import { CONES_DOMAIN, DAY_COUNT, MANY_DAYS, TEMP_DOMAIN } from './data'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { Plot } from '@/components/viz'
import { REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { batchSlope } from '@/lib/ml/mini-batch'
import { mseGradient, predictLine } from '@/lib/ml/simple-line'

/** The knob values where we measure the slope: a model that is still bad. */
const AT = { w: 2, b: 60 }
const TRUE_SLOPE = mseGradient(MANY_DAYS, AT.w, AT.b, REFERENCE_TEMPERATURE).dw
const SIZES = [1, 5, 20, 100] as const
type Size = (typeof SIZES)[number]
const MAX_DRAWS = 40
/** Wide enough for every single-day slope (they run from about −1,720 to +480). */
const SLOPE_DOMAIN: [number, number] = [-1800, 600]

function estimate(size: Size, index: number) {
  return batchSlope(MANY_DAYS, AT, size, size * 1000 + index + 1, REFERENCE_TEMPERATURE)
}

function spread(values: number[]) {
  if (values.length < 2) return 0
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length
  return Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length)
}

export default function SlopeSampler() {
  const [size, setSize] = useState<Size>(1)
  const [draws, setDraws] = useState<Record<Size, number>>({ 1: 0, 5: 0, 20: 0, 100: 0 })

  const count = draws[size]
  const estimates = Array.from({ length: count }, (_, i) => estimate(size, i))
  const slopes = estimates.map((e) => e.slope.dw)
  const latest = estimates[estimates.length - 1]
  const inBatch = new Set(latest?.batch ?? [])
  const mean = slopes.length ? slopes.reduce((sum, v) => sum + v, 0) / slopes.length : 0
  const wrongWay = slopes.filter((s) => s > 0).length

  const foundWrongWay = Array.from({ length: draws[1] }, (_, i) => estimate(1, i).slope.dw).some((s) => s > 0)

  const draw = (n: number) => setDraws((all) => ({ ...all, [size]: Math.min(MAX_DRAWS, all[size] + n) }))

  return (
    <Playground
      title="Guess the slope from a few days"
      description="Pick a batch size, then draw random batches. Each batch gives its own guess of the slope for knob w."
      onReset={() => {
        setSize(1)
        setDraws({ 1: 0, 5: 0, 20: 0, 100: 0 })
      }}
      legend={[
        { label: 'One of the 300 days', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Days in the latest batch', color: 'var(--viz-highlight)', shape: 'ring' },
        { label: 'The model now (w = 2, b = 60)', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Slope guessed from one batch', color: 'var(--viz-gradient)', shape: 'circle' },
        { label: 'True slope from all 300 days', color: 'var(--viz-error)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
          {count === 0 ? (
            <>
              Using all {DAY_COUNT} days, the slope for w is <Value>{TRUE_SLOPE.toFixed(0)}</Value>: negative, so
              training should turn w up. Press “Draw 1 batch” to guess that slope from only {size}{' '}
              {size === 1 ? 'day' : 'days'}.
            </>
          ) : (
            <>
              You drew <Value>{count}</Value> {count === 1 ? 'batch' : 'batches'} of {size}. The latest guess is{' '}
              <Value>{latest.slope.dw.toFixed(0)}</Value>.{' '}
              {count >= 2 ? (
                <>
                  On average the guesses say <Value>{mean.toFixed(0)}</Value> (the true slope is{' '}
                  {TRUE_SLOPE.toFixed(0)}), and they spread by about <Value>±{spread(slopes).toFixed(0)}</Value>.{' '}
                </>
              ) : null}
              {wrongWay > 0
                ? `${wrongWay} of ${count} point the wrong way (positive slope): a step from that batch would make w worse.`
                : 'All of them point the right way so far.'}
            </>
          )}
          </p>
        </Readout>
      }
      controls={
        <>
          <BatchSizePicker
            sizes={SIZES}
            value={size}
            onChange={setSize}
            label="Batch size"
            description="How many random days each guess uses."
          />
          <div className="flex flex-wrap items-end gap-2">
            <Button size="lg" onClick={() => draw(1)} disabled={count >= MAX_DRAWS}>
              Draw 1 batch
            </Button>
            <Button size="lg" variant="outline" onClick={() => draw(10)} disabled={count >= MAX_DRAWS}>
              Draw 10 batches
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={foundWrongWay}>With a batch size of 1, draw batches until one points the wrong way.</TryThis>
          <TryThis done={draws[100] >= 10}>
            Draw at least 10 batches of 100 days. How wide is the spread now?
          </TryThis>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Plot
          label={`The 300 days, temperature against cones sold. ${latest ? `The latest batch of ${size} is highlighted.` : ''}`}
          xDomain={TEMP_DOMAIN}
          yDomain={CONES_DOMAIN}
          xLabel="Temperature (°C)"
          yLabel="Cones sold"
          xTicks={6}
          aspectRatio={1.25}
          maxHeight={320}
        >
          {({ x, y, clipPath }) => (
            <>
              {MANY_DAYS.map((p, i) => (
                <circle key={i} cx={x(p.x)} cy={y(p.y)} r={2.5} fill="var(--viz-data)" fillOpacity={0.35} />
              ))}
              <line
                x1={x(TEMP_DOMAIN[0])}
                y1={y(predictLine(TEMP_DOMAIN[0], AT.w, AT.b, REFERENCE_TEMPERATURE))}
                x2={x(TEMP_DOMAIN[1])}
                y2={y(predictLine(TEMP_DOMAIN[1], AT.w, AT.b, REFERENCE_TEMPERATURE))}
                stroke="var(--viz-model)"
                strokeWidth={2.5}
                clipPath={clipPath}
              />
              {[...inBatch].map((p, i) => (
                <circle
                  key={`b${i}`}
                  cx={x(p.x)}
                  cy={y(p.y)}
                  r={5}
                  fill="none"
                  stroke="var(--viz-highlight)"
                  strokeWidth={2.5}
                />
              ))}
            </>
          )}
        </Plot>
        <Plot
          label={`Slope guesses for knob w from ${count} batches of ${size}. The true slope is ${TRUE_SLOPE.toFixed(0)}.`}
          xDomain={SLOPE_DOMAIN}
          yDomain={[0, MAX_DRAWS]}
          xLabel="Slope for w (guess from one batch)"
          yLabel="Batch number"
          xTicks={5}
          yTicks={4}
          aspectRatio={1.25}
          maxHeight={320}
        >
          {({ x, y, clipPath, margin, innerHeight }) => (
            <>
              <rect
                x={x(0)}
                y={margin.top}
                width={Math.max(0, x(SLOPE_DOMAIN[1]) - x(0))}
                height={innerHeight}
                fill="var(--viz-error)"
                fillOpacity={0.07}
              />
              <text x={x(0) + 6} y={margin.top + 14} className="fill-muted-foreground text-[11px]">
                wrong way →
              </text>
              <line
                x1={x(TRUE_SLOPE)}
                x2={x(TRUE_SLOPE)}
                y1={margin.top}
                y2={margin.top + innerHeight}
                stroke="var(--viz-error)"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <g clipPath={clipPath}>
                {slopes.map((s, i) => (
                  <circle
                    key={i}
                    cx={x(s)}
                    cy={y(i + 0.5)}
                    r={i === slopes.length - 1 ? 5.5 : 4}
                    fill="var(--viz-gradient)"
                    fillOpacity={i === slopes.length - 1 ? 1 : 0.6}
                    stroke={i === slopes.length - 1 ? 'var(--background)' : 'none'}
                    strokeWidth={1.5}
                  />
                ))}
              </g>
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}
