import * as d3 from 'd3'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'

import { Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DraggablePoint, ParamSlider, Plot } from '@/components/viz'
import { ICE_CREAM_DAYS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { fitLine, meanAbsoluteError, meanSquaredError, predictLine } from '@/lib/ml/simple-line'
import { cn } from '@/lib/utils'

const TEMP_DOMAIN: [number, number] = [8, 32]
const CONES_DOMAIN: [number, number] = [0, 200]
const START = { w: 2, b: 70 }
const ORIGINAL_CONES = ICE_CREAM_DAYS.map((day) => day.cones)

type Mode = 'mae' | 'mse'

const W_DOMAIN: [number, number] = [-4, 12]
const formatSi = d3.format('~s')

/** Small chart: the loss for every value of w, with b held where it is. */
function LossByWeight({ cones, w, b, mode }: { cones: number[]; w: number; b: number; mode: Mode }) {
  const points = ICE_CREAM_DAYS.map((day, i) => ({ x: day.temperature, y: cones[i] }))
  const loss = (wValue: number) =>
    mode === 'mse'
      ? meanSquaredError(points, wValue, b, REFERENCE_TEMPERATURE)
      : meanAbsoluteError(points, wValue, b, REFERENCE_TEMPERATURE)
  const ws = d3.range(W_DOMAIN[0], W_DOMAIN[1] + 0.001, 0.1)
  const values = ws.map(loss)
  const yDomain = d3
    .scaleLinear()
    .domain([0, d3.max(values) ?? 1])
    .nice()
    .domain() as [number, number]

  return (
    <Plot
      label={`Loss for every value of w. Your w of ${w.toFixed(1)} gives a loss of ${loss(w).toFixed(0)}.`}
      xDomain={W_DOMAIN}
      yDomain={yDomain}
      xLabel="knob w (cones per degree)"
      yLabel={mode === 'mse' ? 'MSE' : 'MAE'}
      xTicks={8}
      yTicks={3}
      yTickFormat={formatSi}
      aspectRatio={4}
      minHeight={150}
      maxHeight={170}
    >
      {({ x, y, clipPath }) => (
        <>
          <path
            d={
              d3
                .line<number>()
                .x((_, i) => x(ws[i]))
                .y((v) => y(v))(values) ?? ''
            }
            fill="none"
            stroke="var(--viz-error)"
            strokeWidth={2.5}
            clipPath={clipPath}
          />
          <circle cx={x(w)} cy={y(loss(w))} r={6} fill="var(--primary)" stroke="var(--background)" strokeWidth={2} />
        </>
      )}
    </Plot>
  )
}

export default function LossExplorer() {
  const [w, setW] = useState(START.w)
  const [b, setB] = useState(START.b)
  const [cones, setCones] = useState(ORIGINAL_CONES)
  const [mode, setMode] = useState<Mode>('mse')
  const [bestWithOutlier, setBestWithOutlier] = useState(false)

  const points = ICE_CREAM_DAYS.map((day, i) => ({ x: day.temperature, y: cones[i] }))
  const errors = points.map((p) => predictLine(p.x, w, b, REFERENCE_TEMPERATURE) - p.y)
  const mse = meanSquaredError(points, w, b, REFERENCE_TEMPERATURE)
  const mae = meanAbsoluteError(points, w, b, REFERENCE_TEMPERATURE)
  const worst = errors.reduce((best, e, i) => (Math.abs(e) > Math.abs(errors[best]) ? i : best), 0)
  const worstShare = mse === 0 ? 0 : (errors[worst] ** 2 / errors.length / mse) * 100
  const hasOutlier = cones.some((c, i) => Math.abs(c - ORIGINAL_CONES[i]) > 40)
  const [t0, t1] = TEMP_DOMAIN

  const setConeAt = (index: number, value: number) => {
    const clamped = Math.round(Math.max(CONES_DOMAIN[0], Math.min(CONES_DOMAIN[1], value)))
    setCones((all) => all.map((c, i) => (i === index ? clamped : c)))
  }

  const showBest = () => {
    const best = fitLine(points, REFERENCE_TEMPERATURE)
    setW(Math.round(best.w * 10) / 10)
    setB(Math.round(best.b))
    if (hasOutlier) setBestWithOutlier(true)
  }

  const reset = () => {
    setW(START.w)
    setB(START.b)
    setCones(ORIGINAL_CONES)
    setBestWithOutlier(false)
  }

  return (
    <Playground
      title="Measure the misses"
      description="Drag any dot up or down (or focus it and use the arrow keys). Move the line with the knobs."
      onReset={reset}
      legend={[
        { label: 'Real day (drag me)', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Model line', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Miss (error)', color: 'var(--viz-error)', shape: 'line' },
        ...(mode === 'mse'
          ? [{ label: 'Squared miss (area)', color: 'var(--viz-error)', shape: 'square' as const }]
          : []),
      ]}
      readout={
        <>
          <div className="grid grid-cols-2 gap-3">
            <Stat
              label="Mean absolute error"
              value={mae.toFixed(1)}
              hint="cones"
              className={cn(mode === 'mae' && 'ring-2 ring-primary')}
            />
            <Stat
              label="Mean squared error"
              value={mse.toFixed(0)}
              hint="cones²"
              className={cn(mode === 'mse' && 'ring-2 ring-primary')}
            />
          </div>
          <Readout>
            {mode === 'mae' ? (
              <p>
                On average the line misses by <Value>{mae.toFixed(1)}</Value> cones. A miss of 20 counts twice as much
                as a miss of 10 — every cone of error counts the same.
              </p>
            ) : (
              <p>
                The average squared miss is <Value>{mse.toFixed(0)}</Value>. Your worst day,{' '}
                {ICE_CREAM_DAYS[worst].label} (off by <Value>{Math.abs(errors[worst]).toFixed(0)}</Value> cones), makes
                up <Value>{worstShare.toFixed(0)}%</Value> of it on its own — one day out of {points.length}.
              </p>
            )}
          </Readout>
        </>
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
            valueText={(v) => `${v.toFixed(0)} cones on a 20 degree day`}
            description="Moves the whole line up or down."
            onChange={setB}
          />
          <ParamSlider
            label={
              <>
                Knob <span className="font-mono">w</span>: cones per extra degree
              </>
            }
            value={w}
            min={W_DOMAIN[0]}
            max={W_DOMAIN[1]}
            step={0.1}
            valueText={(v) => `${v.toFixed(1)} cones per extra degree`}
            description="Tilts the line: how many more cones each warmer degree adds."
            onChange={setW}
          />
          <div className="flex flex-col gap-1 sm:col-span-2">
            <p className="text-sm font-medium text-foreground">The loss for every value of w (b stays at {b})</p>
            <p className="text-xs text-muted-foreground">
              The dot on the curve is your line. Lower is better. Turn <span className="font-mono">w</span> and watch
              the dot slide along the curve.
            </p>
            <LossByWeight cones={cones} w={w} b={b} mode={mode} />
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button size="lg" variant="outline" onClick={showBest}>
              <Sparkles data-icon="inline-start" aria-hidden />
              Show the lowest-MSE line
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={mse < 100}>Use the knobs to get the MSE under 100.</TryThis>
          <TryThis done={Math.abs(errors[worst]) > 50 && mode === 'mse' && hasOutlier}>
            Drag one day far away (more than 50 cones from the line). How much of the MSE is that one day?
          </TryThis>
          <TryThis done={bestWithOutlier}>
            With that far-away day in place, press “Show the lowest-MSE line”. Does the line lean toward it?
          </TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div role="radiogroup" aria-label="How to score the misses" className="flex flex-wrap gap-1.5">
          {(
            [
              ['mse', 'Mean squared error (MSE)'],
              ['mae', 'Mean absolute error (MAE)'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                'min-h-9 rounded-full border border-border px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                mode === value ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <Plot
          label="Chart of real days, the model line, and the misses"
          xDomain={TEMP_DOMAIN}
          yDomain={CONES_DOMAIN}
          xLabel="Temperature (°C)"
          yLabel="Cones sold"
          xTicks={6}
          minHeight={280}
        >
          {({ x, y, clipPath }) => (
            <>
              {/* Clip the line, misses and squares to the plot area so a steep line keeps its true slope. */}
              <g clipPath={clipPath} pointerEvents="none">
                {mode === 'mse'
                  ? points.map((p, i) => {
                      const side = Math.abs(y(p.y) - y(p.y + errors[i]))
                      const top = Math.min(y(p.y), y(p.y + errors[i]))
                      // Draw the square on the side with more room.
                      const left = p.x > 24 ? x(p.x) - side : x(p.x)
                      return (
                        <rect
                          key={`sq${i}`}
                          x={left}
                          y={top}
                          width={side}
                          height={side}
                          fill="var(--viz-error)"
                          fillOpacity={i === worst ? 0.28 : 0.14}
                          stroke="var(--viz-error)"
                          strokeOpacity={0.6}
                        />
                      )
                    })
                  : null}
                <line
                  x1={x(t0)}
                  y1={y(predictLine(t0, w, b, REFERENCE_TEMPERATURE))}
                  x2={x(t1)}
                  y2={y(predictLine(t1, w, b, REFERENCE_TEMPERATURE))}
                  stroke="var(--viz-model)"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                {points.map((p, i) => (
                  <line
                    key={`e${i}`}
                    x1={x(p.x)}
                    x2={x(p.x)}
                    y1={y(p.y)}
                    y2={y(p.y + errors[i])}
                    stroke="var(--viz-error)"
                    strokeWidth={2.5}
                  />
                ))}
              </g>
              {points.map((p, i) => (
                <g key={`p${i}`}>
                  <DraggablePoint
                    label={`${ICE_CREAM_DAYS[i].label}, ${ICE_CREAM_DAYS[i].temperature} degrees`}
                    x={p.x}
                    y={p.y}
                    axis="y"
                    step={5}
                    radius={6}
                    color="var(--viz-data)"
                    valueText={(pt) =>
                      `${Math.round(pt.y)} cones sold; the model is off by ${Math.round(Math.abs(errors[i]))}`
                    }
                    onChange={(next) => setConeAt(i, next.y)}
                  />
                  {cones[i] !== ORIGINAL_CONES[i] ? (
                    <circle
                      cx={x(p.x)}
                      cy={y(p.y)}
                      r={7}
                      fill="none"
                      stroke="var(--viz-highlight)"
                      strokeWidth={2}
                      pointerEvents="none"
                    />
                  ) : null}
                </g>
              ))}
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}
