import { ArrowDown, ArrowRight } from 'lucide-react'
import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { ICE_CREAM_POINTS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { meanAbsoluteError, predictLine } from '@/lib/ml/simple-line'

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
    <div
      className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center"
      role="group"
      aria-label="The model as a machine"
    >
      <div className="border-border bg-muted/40 rounded-lg border px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">Input</p>
        <p className="tabular text-lg">{temperature} °C</p>
      </div>
      <ArrowRight aria-hidden className="text-muted-foreground hidden size-4 shrink-0 sm:block" />
      <ArrowDown aria-hidden className="text-muted-foreground mx-auto size-4 sm:hidden" />
      <div className="border-primary/50 bg-primary/5 flex-1 rounded-lg border px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">Model (the rule, with your knob values)</p>
        <p className="tabular text-sm md:text-base">
          <span className="text-viz-model font-semibold">{b}</span> {signed(w)} × ({temperature} − 20)
        </p>
        <p className="text-muted-foreground tabular text-xs">
          = {b} {signed(w * offset)}
        </p>
      </div>
      <ArrowRight aria-hidden className="text-muted-foreground hidden size-4 shrink-0 sm:block" />
      <ArrowDown aria-hidden className="text-muted-foreground mx-auto size-4 sm:hidden" />
      <div className="border-border bg-muted/40 rounded-lg border px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">Output</p>
        <p className="tabular text-lg font-semibold">{Math.round(output)} cones</p>
      </div>
    </div>
  )
}

export default function KnobExplorer() {
  const [w, setW] = useState(START.w)
  const [b, setB] = useState(START.b)
  const [temperature, setTemperature] = useState(START.temperature)

  const [t0, t1] = TEMP_DOMAIN
  const prediction = predictLine(temperature, w, b, REFERENCE_TEMPERATURE)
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
    <Playground
      title="Turn the knobs"
      description="The green line is your model's answer for every temperature. Two knobs set its shape."
      onReset={reset}
      legend={[
        { label: 'Past day', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Your model (a line)', color: 'var(--viz-model)', shape: 'line' },
        { label: 'The question day and its prediction', color: 'var(--viz-gradient)', shape: 'ring' },
      ]}
      readout={
        <Readout>
          <p>
            On a {temperature} °C day your model predicts <Value>{Math.round(prediction)}</Value> cones. {slopeWords}
          </p>
          <p className="mt-2">
            Against the 12 real days, your line is off by <Value>{averageMiss.toFixed(1)}</Value> cones a day on
            average. {fitWords}
          </p>
        </Readout>
      }
      controls={
        <>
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
            description="Slides the whole line up and down."
            color="var(--viz-model)"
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
            description="Tilts the line around the 20 °C dot."
            color="var(--viz-model)"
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
            description="The day you ask the model about."
            color="var(--viz-gradient)"
            onChange={setTemperature}
          />
        </>
      }
      footer={
        <>
          <TryThis done={Math.abs(w) < 0.05}>
            Make a model that ignores the temperature completely (<span className="font-mono">w = 0</span>).
          </TryThis>
          <TryThis done={averageMiss < 10}>
            Make the line run through the dots, off by less than 10 cones a day.
          </TryThis>
          <TryThis done={averageMiss < 10 && temperature === 30}>
            Keep it close and ask about a 30 °C day. What does your model say?
          </TryThis>
          <p className="text-muted-foreground text-xs">
            A 30 °C day is hotter than any day in the notebook. Your model still answers ({Math.round(at30)} cones) —
            a model always answers, even when it is guessing beyond its data.
          </p>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Plot
          label={`Your model is a line. On a ${temperature} degree day it predicts ${Math.round(prediction)} cones.`}
          xDomain={TEMP_DOMAIN}
          yDomain={CONES_DOMAIN}
          xLabel="Temperature (°C)"
          yLabel="Cones sold"
          xTicks={6}
        >
          {({ x, y, clipPath, margin, innerWidth, innerHeight }) => {
            const qx = x(temperature)
            const rightHalf = qx > margin.left + innerWidth / 2
            return (
              <>
                <line
                  x1={x(REFERENCE_TEMPERATURE)}
                  x2={x(REFERENCE_TEMPERATURE)}
                  y1={y(CONES_DOMAIN[0])}
                  y2={y(CONES_DOMAIN[1])}
                  stroke="var(--viz-axis)"
                  strokeDasharray="2 4"
                />
                <text
                  x={x(REFERENCE_TEMPERATURE) + 4}
                  y={margin.top + 10}
                  className="fill-muted-foreground text-[11px]"
                >
                  20 °C
                </text>
                {ICE_CREAM_POINTS.map((p, i) => (
                  <circle key={i} cx={x(p.x)} cy={y(p.y)} r={6} fill="var(--viz-data)" fillOpacity={0.85} />
                ))}
                <g clipPath={clipPath}>
                  <line
                    x1={x(t0)}
                    y1={y(predictLine(t0, w, b, REFERENCE_TEMPERATURE))}
                    x2={x(t1)}
                    y2={y(predictLine(t1, w, b, REFERENCE_TEMPERATURE))}
                    stroke="var(--viz-model)"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <circle cx={x(REFERENCE_TEMPERATURE)} cy={y(b)} r={4} fill="var(--viz-model)" />
                  <line
                    x1={qx}
                    x2={qx}
                    y1={y(CONES_DOMAIN[0])}
                    y2={y(prediction)}
                    stroke="var(--viz-gradient)"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={qx}
                    cy={y(prediction)}
                    r={7}
                    fill="var(--background)"
                    stroke="var(--viz-gradient)"
                    strokeWidth={3}
                  />
                </g>
                {offChart ? (
                  <text
                    x={qx}
                    y={offChart === 'above' ? margin.top + 28 : margin.top + innerHeight - 8}
                    textAnchor={rightHalf ? 'end' : 'start'}
                    dx={rightHalf ? -6 : 6}
                    className="text-[11px] font-semibold"
                    fill="var(--viz-gradient)"
                  >
                    {offChart === 'above' ? '▲' : '▼'} {Math.round(prediction)} cones (off the chart)
                  </text>
                ) : null}
              </>
            )
          }}
        </Plot>

        <FunctionMachine temperature={temperature} w={w} b={b} />
      </div>
    </Playground>
  )
}
