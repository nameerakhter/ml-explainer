import * as d3 from 'd3'
import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'

import { Axes } from '../../-start-here-kit/axes'
import { VIZ } from '../../-start-here-kit/colors'
import { Legend } from '../../-start-here-kit/legend'
import { ParamSlider } from '../../-start-here-kit/param-slider'
import { Num, Readout } from '../../-start-here-kit/readout'
import { TryThis } from '../../-start-here-kit/try-this'
import { useChartWidth } from '../../-start-here-kit/use-chart-width'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { meanAbsoluteError, predictLine } from '@/lib/ml/simple-line'

const HEIGHT = 320
const MARGIN = { top: 28, right: 16, bottom: 44, left: 44 }
const TEMP_DOMAIN: [number, number] = [8, 32]
const CONES_DOMAIN: [number, number] = [0, 200]
const START = { w: 1, b: 60, temperature: 25 }

function signed(value: number, digits = 1) {
  return value < 0 ? `− ${Math.abs(value).toFixed(digits)}` : `+ ${value.toFixed(digits)}`
}

/** The model as a machine: input → rule with the current knob values → output. */
function FunctionMachine({ temperature, w, b }: { temperature: number; w: number; b: number }) {
  const output = predictLine(temperature, w, b, REFERENCE_TEMPERATURE)
  const offset = temperature - REFERENCE_TEMPERATURE
  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center" role="group" aria-label="The model as a machine">
      <div className="border-border bg-muted/40 rounded-lg border px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">Input</p>
        <p className="font-mono text-lg tabular-nums">{temperature} °C</p>
      </div>
      <ArrowRight aria-hidden className="text-muted-foreground hidden size-4 shrink-0 sm:block" />
      <ArrowDown aria-hidden className="text-muted-foreground mx-auto size-4 sm:hidden" />
      <div className="border-primary/50 bg-primary/5 flex-1 rounded-lg border px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">Model (the rule, with your knob values)</p>
        <p className="font-mono text-sm tabular-nums md:text-base">
          <span style={{ color: VIZ.model }} className="font-semibold">{b}</span> {signed(w)} × ({temperature} − 20)
        </p>
        <p className="text-muted-foreground font-mono text-xs tabular-nums">
          = {b} {signed(w * offset)}
        </p>
      </div>
      <ArrowRight aria-hidden className="text-muted-foreground hidden size-4 shrink-0 sm:block" />
      <ArrowDown aria-hidden className="text-muted-foreground mx-auto size-4 sm:hidden" />
      <div className="border-border bg-muted/40 rounded-lg border px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">Output</p>
        <p className="font-mono text-lg font-semibold tabular-nums">{Math.round(output)} cones</p>
      </div>
    </div>
  )
}

export default function KnobExplorer() {
  const [ref, width] = useChartWidth()
  const [w, setW] = useState(START.w)
  const [b, setB] = useState(START.b)
  const [temperature, setTemperature] = useState(START.temperature)

  const x = d3.scaleLinear().domain(TEMP_DOMAIN).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain(CONES_DOMAIN).range([HEIGHT - MARGIN.bottom, MARGIN.top])
  const [t0, t1] = TEMP_DOMAIN
  const prediction = predictLine(temperature, w, b, REFERENCE_TEMPERATURE)
  // Clip the line to the plot area. Clamping each endpoint would bend its slope.
  const clipId = useId()
  const offChart = prediction > CONES_DOMAIN[1] ? 'above' : prediction < CONES_DOMAIN[0] ? 'below' : null
  const averageMiss = meanAbsoluteError(ICE_CREAM_POINTS, w, b, REFERENCE_TEMPERATURE)
  const at30 = predictLine(30, w, b, REFERENCE_TEMPERATURE)

  const slopeWords =
    Math.abs(w) < 0.05
      ? 'Temperature does not change the answer at all: the model predicts the same for every day.'
      : w > 0
        ? `Each degree warmer adds ${w.toFixed(1)} cones.`
        : `Each degree warmer takes away ${Math.abs(w).toFixed(1)} cones — the model thinks heat is bad for ice cream.`
  const fitWords =
    averageMiss < 10
      ? 'That is close to the real days.'
      : averageMiss < 20
        ? 'Getting closer.'
        : 'That is far from the real days.'

  const reset = () => {
    setW(START.w)
    setB(START.b)
    setTemperature(START.temperature)
  }

  return (
    <InteractivePanel
      title="Turn the knobs"
      description="The green line is your model's answer for every temperature. Two knobs set its shape."
    >
      <div className="space-y-5">
        <Legend
          items={[
            { label: 'Past day', color: VIZ.data, shape: 'dot' },
            { label: 'Your model (a line)', color: VIZ.model, shape: 'line' },
            { label: 'The question day and its prediction', color: VIZ.gradient, shape: 'ring' },
          ]}
        />
        <div ref={ref}>
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Your model is a line. On a ${temperature} degree day it predicts ${Math.round(prediction)} cones.`}
            className="block max-w-full"
          >
            <defs>
              <clipPath id={clipId}>
                <rect
                  x={MARGIN.left}
                  y={MARGIN.top}
                  width={Math.max(0, width - MARGIN.left - MARGIN.right)}
                  height={HEIGHT - MARGIN.top - MARGIN.bottom}
                />
              </clipPath>
            </defs>
            <Axes x={x} y={y} xLabel="Temperature (°C)" yLabel="Cones sold" />
            <line
              x1={x(REFERENCE_TEMPERATURE)}
              x2={x(REFERENCE_TEMPERATURE)}
              y1={y(CONES_DOMAIN[0])}
              y2={y(CONES_DOMAIN[1])}
              stroke={VIZ.axis}
              strokeDasharray="2 4"
            />
            <text x={x(REFERENCE_TEMPERATURE) + 4} y={MARGIN.top + 10} className="fill-muted-foreground text-[11px]">
              20 °C
            </text>
            {ICE_CREAM_POINTS.map((p, i) => (
              <circle key={i} cx={x(p.x)} cy={y(p.y)} r={6} fill={VIZ.data} fillOpacity={0.85} />
            ))}
            <g clipPath={`url(#${clipId})`}>
              <line
                x1={x(t0)}
                y1={y(predictLine(t0, w, b, REFERENCE_TEMPERATURE))}
                x2={x(t1)}
                y2={y(predictLine(t1, w, b, REFERENCE_TEMPERATURE))}
                stroke={VIZ.model}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={x(REFERENCE_TEMPERATURE)} cy={y(b)} r={4} fill={VIZ.model} />
              <line
                x1={x(temperature)}
                x2={x(temperature)}
                y1={y(CONES_DOMAIN[0])}
                y2={y(prediction)}
                stroke={VIZ.gradient}
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <circle
                cx={x(temperature)}
                cy={y(prediction)}
                r={7}
                fill="var(--background)"
                stroke={VIZ.gradient}
                strokeWidth={3}
              />
            </g>
            {offChart ? (
              <text
                x={x(temperature)}
                y={offChart === 'above' ? MARGIN.top + 28 : HEIGHT - MARGIN.bottom - 8}
                textAnchor={x(temperature) > width / 2 ? 'end' : 'start'}
                dx={x(temperature) > width / 2 ? -6 : 6}
                className="text-[11px] font-semibold"
                fill={VIZ.gradient}
              >
                {offChart === 'above' ? '▲' : '▼'} {Math.round(prediction)} cones (off the chart)
              </text>
            ) : null}
          </svg>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <ParamSlider
            label={
              <>
                Knob <span className="font-mono">b</span>: cones on a 20 °C day
              </>
            }
            value={b}
            min={0}
            max={160}
            step={1}
            format={(v) => v.toFixed(0)}
            valueText={(v) => `${v} cones on a 20 degree day`}
            onChange={setB}
          />
          <ParamSlider
            label={
              <>
                Knob <span className="font-mono">w</span>: cones per extra degree
              </>
            }
            value={w}
            min={-4}
            max={12}
            step={0.1}
            valueText={(v) => `${v.toFixed(1)} cones per degree`}
            onChange={setW}
          />
          <ParamSlider
            label="Question: a day of"
            value={temperature}
            min={TEMP_DOMAIN[0]}
            max={TEMP_DOMAIN[1]}
            step={1}
            format={(v) => `${v} °C`}
            valueText={(v) => `${v} degrees`}
            onChange={setTemperature}
          />
        </div>

        <FunctionMachine temperature={temperature} w={w} b={b} />

        <Readout>
          <p>
            On a {temperature} °C day your model predicts <Num>{Math.round(prediction)}</Num> cones. {slopeWords}
          </p>
          <p className="mt-2">
            Against the 12 real days, your line is off by <Num>{averageMiss.toFixed(1)}</Num> cones a day on average.{' '}
            {fitWords}
          </p>
        </Readout>

        <div className="flex flex-wrap gap-2">
          <Button size="lg" variant="ghost" onClick={reset} icon={<RotateCcw aria-hidden />}>
            Reset
          </Button>
        </div>

        <TryThis
          goals={[
            {
              id: 'flat',
              label: (
                <>
                  Make a model that ignores the temperature completely (<span className="font-mono">w = 0</span>).
                </>
              ),
              done: Math.abs(w) < 0.05,
            },
            {
              id: 'fit',
              label: 'Make the line run through the dots, off by less than 10 cones a day.',
              done: averageMiss < 10,
            },
            {
              id: 'thirty',
              label: 'Keep it close and ask about a 30 °C day. What does your model say?',
              done: averageMiss < 10 && temperature === 30,
            },
          ]}
        />
        <p className="text-muted-foreground text-xs">
          A 30 °C day is hotter than any day in the notebook. Your model still answers ({Math.round(at30)} cones) — a
          model always answers, even when it is guessing beyond its data.
        </p>
      </div>
    </InteractivePanel>
  )
}
