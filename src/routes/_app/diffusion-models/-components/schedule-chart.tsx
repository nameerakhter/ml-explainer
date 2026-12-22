import * as d3 from 'd3'
import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { DataPoint, ParamSlider, Plot } from '@/components/viz'
import { createSchedule, DEFAULT_BETA_END, STEPS, type ScheduleName } from '@/lib/ml/diffusion'

const steps = d3.range(STEPS + 1)

export function ScheduleChart() {
  const [name, setName] = useState<ScheduleName>('linear')
  const [betaEnd, setBetaEnd] = useState(DEFAULT_BETA_END)
  const [t, setT] = useState(30)
  const schedule = createSchedule(name, betaEnd)
  const beta = schedule.beta[t]
  const alphaBar = schedule.alphaBar[t]
  const end = schedule.alphaBar[STEPS]
  // The cosine betas rise to 0.999 in the last steps, so its chart needs the full range.
  const betaTop = name === 'cosine' ? 1 : 0.3

  const reset = () => {
    setName('linear')
    setBetaEnd(DEFAULT_BETA_END)
    setT(30)
  }

  return (
    <Playground
      title="The noise schedule"
      description="Choose how much noise each step adds, and see how fast the picture fades."
      onReset={reset}
      legend={[
        { label: 'ᾱ: share of the picture left (top chart)', color: 'var(--viz-model)', shape: 'line' },
        { label: 'β: noise added at this step (bottom chart)', color: 'var(--viz-error)', shape: 'line' },
        { label: 'step you picked', color: 'var(--viz-highlight)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
            Step <Value>{t}</Value>: this step adds noise with variance β = <Value>{beta.toFixed(3)}</Value>.
            After it, ᾱ = <Value>{formatShare(alphaBar)}</Value> of the picture’s variance is left.
          </p>
          <p>
            At the last step, ᾱ = <Value>{formatShare(end)}</Value>.{' '}
            {end < 0.01
              ? 'The end is almost pure noise, as it should be.'
              : 'Too much picture is left at the end. You cannot start generating from pure noise.'}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Step t"
            value={t}
            min={1}
            max={STEPS}
            step={1}
            valueText={(v) => `step ${v} of ${STEPS}`}
            onChange={setT}
          />
          <ParamSlider
            label="Largest β (linear schedule)"
            description={name === 'linear' ? 'β grows in a straight line from 0.001 to this value.' : 'The cosine schedule does not use this.'}
            value={betaEnd}
            min={0.01}
            max={0.3}
            step={0.01}
            disabled={name !== 'linear'}
            onChange={setBetaEnd}
          />
          <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-medium">Schedule shape</span>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={name}
              onValueChange={(next) => {
                if (next) setName(next as ScheduleName)
              }}
              aria-label="Schedule shape"
            >
              <ToggleGroupItem value="linear">Linear</ToggleGroupItem>
              <ToggleGroupItem value="cosine">Cosine</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={name === 'linear' && end > 0.3}>Make the steps so gentle that over 30% of the picture survives to the end.</TryThis>
          <TryThis done={name === 'cosine' && t === 50}>Switch to cosine and go to step 50. Compare ᾱ with the linear schedule at the same step.</TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <Curve
          label="Share of picture left, alpha bar, against step"
          yLabel="ᾱ (left)"
          yDomain={[0, 1]}
          values={schedule.alphaBar}
          t={t}
          color="var(--viz-model)"
        />
        <Curve
          label="Noise added per step, beta, against step"
          yLabel="β (added)"
          yDomain={[0, betaTop]}
          values={schedule.beta}
          t={t}
          color="var(--viz-error)"
        />
      </div>
    </Playground>
  )
}

function Curve({
  label,
  yLabel,
  yDomain,
  values,
  t,
  color,
}: {
  label: string
  yLabel: string
  yDomain: [number, number]
  values: number[]
  t: number
  color: string
}) {
  return (
    <Plot label={label} xDomain={[0, STEPS]} yDomain={yDomain} xLabel="step t" yLabel={yLabel} aspectRatio={3} minHeight={170} maxHeight={220}>
      {({ x, y, margin, innerHeight }) => (
        <>
          <path
            d={d3.line<number>().x((i) => x(i)).y((i) => y(values[i]))(steps) ?? ''}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
          />
          <line x1={x(t)} x2={x(t)} y1={margin.top} y2={margin.top + innerHeight} stroke="var(--viz-highlight)" strokeWidth={2} strokeDasharray="4 4" />
          <DataPoint x={t} y={values[t]} color={color} radius={5} />
        </>
      )}
    </Plot>
  )
}

function formatShare(value: number) {
  return value < 0.001 ? value.toExponential(1) : value.toFixed(3)
}
