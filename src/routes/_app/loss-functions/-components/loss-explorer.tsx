import * as d3 from 'd3'
import { RotateCcw, Sparkles } from 'lucide-react'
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
import { ICE_CREAM_DAYS, REFERENCE_TEMPERATURE } from '@/lib/ml/datasets/ice-cream'
import { fitLine, meanAbsoluteError, meanSquaredError, predictLine } from '@/lib/ml/simple-line'
import { cn } from '@/lib/utils'

const HEIGHT = 340
const MARGIN = { top: 28, right: 16, bottom: 44, left: 44 }
const TEMP_DOMAIN: [number, number] = [8, 32]
const CONES_DOMAIN: [number, number] = [0, 200]
const START = { w: 2, b: 70 }
const ORIGINAL_CONES = ICE_CREAM_DAYS.map((day) => day.cones)

type Mode = 'mae' | 'mse'

const MINI_HEIGHT = 150
const MINI_MARGIN = { top: 22, right: 12, bottom: 38, left: 52 }
const W_DOMAIN: [number, number] = [-4, 12]

/** Small chart: the loss for every value of w, with b held where it is. */
function LossByWeight({ cones, w, b, mode }: { cones: number[]; w: number; b: number; mode: Mode }) {
  const [ref, width] = useChartWidth()
  const points = ICE_CREAM_DAYS.map((day, i) => ({ x: day.temperature, y: cones[i] }))
  const loss = (wValue: number) =>
    mode === 'mse'
      ? meanSquaredError(points, wValue, b, REFERENCE_TEMPERATURE)
      : meanAbsoluteError(points, wValue, b, REFERENCE_TEMPERATURE)
  const ws = d3.range(W_DOMAIN[0], W_DOMAIN[1] + 0.001, 0.1)
  const values = ws.map(loss)
  const x = d3.scaleLinear().domain(W_DOMAIN).range([MINI_MARGIN.left, width - MINI_MARGIN.right])
  const y = d3
    .scaleLinear()
    .domain([0, d3.max(values) ?? 1])
    .nice()
    .range([MINI_HEIGHT - MINI_MARGIN.bottom, MINI_MARGIN.top])
  const path = d3
    .line<number>()
    .x((_, i) => x(ws[i]))
    .y((v) => y(v))(values)

  return (
    <div ref={ref}>
      <svg
        width={width}
        height={MINI_HEIGHT}
        role="img"
        aria-label={`Loss for every value of w. Your w of ${w.toFixed(1)} gives a loss of ${loss(w).toFixed(0)}.`}
        className="block max-w-full"
      >
        <Axes x={x} y={y} xLabel="knob w (cones per degree)" yLabel={mode === 'mse' ? 'MSE' : 'MAE'} yTicks={3} formatY={d3.format('~s')} />
        <path d={path ?? ''} fill="none" stroke={VIZ.error} strokeWidth={2.5} />
        <circle cx={x(w)} cy={y(loss(w))} r={6} fill={VIZ.ball} stroke="var(--background)" strokeWidth={2} />
      </svg>
    </div>
  )
}

export default function LossExplorer() {
  const [ref, width] = useChartWidth()
  const [w, setW] = useState(START.w)
  const [b, setB] = useState(START.b)
  const [cones, setCones] = useState(ORIGINAL_CONES)
  const [mode, setMode] = useState<Mode>('mse')
  const [dragging, setDragging] = useState<number | null>(null)
  const [bestWithOutlier, setBestWithOutlier] = useState(false)

  const x = d3.scaleLinear().domain(TEMP_DOMAIN).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain(CONES_DOMAIN).range([HEIGHT - MARGIN.bottom, MARGIN.top])

  const points = ICE_CREAM_DAYS.map((day, i) => ({ x: day.temperature, y: cones[i] }))
  const errors = points.map((p) => predictLine(p.x, w, b, REFERENCE_TEMPERATURE) - p.y)
  const mse = meanSquaredError(points, w, b, REFERENCE_TEMPERATURE)
  const mae = meanAbsoluteError(points, w, b, REFERENCE_TEMPERATURE)
  const worst = errors.reduce((best, e, i) => (Math.abs(e) > Math.abs(errors[best]) ? i : best), 0)
  const worstShare = mse === 0 ? 0 : (errors[worst] ** 2 / errors.length / mse) * 100
  const hasOutlier = cones.some((c, i) => Math.abs(c - ORIGINAL_CONES[i]) > 40)
  const [t0, t1] = TEMP_DOMAIN
  // Clip the line, misses and squares to the plot area so a steep line keeps its true slope.
  const clipId = useId()

  const setConeAt = (index: number, value: number) => {
    const clamped = Math.round(Math.max(CONES_DOMAIN[0], Math.min(CONES_DOMAIN[1], value)))
    setCones((all) => all.map((c, i) => (i === index ? clamped : c)))
  }

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (dragging === null) return
    const box = event.currentTarget.getBoundingClientRect()
    setConeAt(dragging, y.invert(event.clientY - box.top))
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
  }

  return (
    <InteractivePanel
      title="Measure the misses"
      description="Drag any dot up or down (or focus it and use the arrow keys). Move the line with the knobs."
    >
      <div className="space-y-5">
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
                'border-border focus-visible:ring-ring/50 min-h-9 rounded-full border px-3 text-sm outline-none focus-visible:ring-3',
                mode === value ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <Legend
          items={[
            { label: 'Real day (drag me)', color: VIZ.data, shape: 'dot' },
            { label: 'Model line', color: VIZ.model, shape: 'line' },
            { label: 'Miss (error)', color: VIZ.error, shape: 'line' },
            ...(mode === 'mse' ? [{ label: 'Squared miss (area)', color: VIZ.error, shape: 'square' as const }] : []),
          ]}
        />

        <div ref={ref}>
          <svg
            width={width}
            height={HEIGHT}
            role="group"
            aria-label="Chart of real days, the model line, and the misses"
            className="block max-w-full touch-pan-y select-none"
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragging(null)}
            onPointerLeave={() => setDragging(null)}
          >
            <Axes x={x} y={y} xLabel="Temperature (°C)" yLabel="Cones sold" />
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
            <g clipPath={`url(#${clipId})`}>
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
                      fill={VIZ.error}
                      fillOpacity={i === worst ? 0.28 : 0.14}
                      stroke={VIZ.error}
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
                stroke={VIZ.model}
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
                  stroke={VIZ.error}
                  strokeWidth={2.5}
                />
              ))}
            </g>
            {points.map((p, i) => (
              <g key={`p${i}`}>
                <circle
                  cx={x(p.x)}
                  cy={y(p.y)}
                  r={16}
                  fill="transparent"
                  className="cursor-ns-resize touch-none"
                  onPointerDown={(event) => {
                    event.currentTarget.ownerSVGElement?.setPointerCapture(event.pointerId)
                    setDragging(i)
                  }}
                />
                <circle
                  role="slider"
                  tabIndex={0}
                  aria-label={`${ICE_CREAM_DAYS[i].label}, ${ICE_CREAM_DAYS[i].temperature} degrees`}
                  aria-valuenow={p.y}
                  aria-valuemin={CONES_DOMAIN[0]}
                  aria-valuemax={CONES_DOMAIN[1]}
                  aria-valuetext={`${p.y} cones sold; the model is off by ${Math.round(Math.abs(errors[i]))}`}
                  cx={x(p.x)}
                  cy={y(p.y)}
                  r={dragging === i ? 8 : 6}
                  fill={VIZ.data}
                  stroke={cones[i] !== ORIGINAL_CONES[i] ? VIZ.highlight : 'var(--background)'}
                  strokeWidth={2}
                  className="pointer-events-none outline-none focus-visible:stroke-(--ring) focus-visible:stroke-[4px]"
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
                      event.preventDefault()
                      setConeAt(i, p.y + 5)
                    }
                    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
                      event.preventDefault()
                      setConeAt(i, p.y - 5)
                    }
                  }}
                />
              </g>
            ))}
          </svg>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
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
            onChange={setW}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={cn('rounded-lg border px-3 py-2', mode === 'mae' ? 'border-primary' : 'border-border')}>
            <p className="text-muted-foreground text-xs">Mean absolute error</p>
            <p className="font-mono text-xl tabular-nums">{mae.toFixed(1)}</p>
            <p className="text-muted-foreground text-xs">cones</p>
          </div>
          <div className={cn('rounded-lg border px-3 py-2', mode === 'mse' ? 'border-primary' : 'border-border')}>
            <p className="text-muted-foreground text-xs">Mean squared error</p>
            <p className="font-mono text-xl tabular-nums">{mse.toFixed(0)}</p>
            <p className="text-muted-foreground text-xs">cones²</p>
          </div>
        </div>

        <Readout>
          {mode === 'mae' ? (
            <p>
              On average the line misses by <Num>{mae.toFixed(1)}</Num> cones. A miss of 20 counts twice as much as a
              miss of 10 — every cone of error counts the same.
            </p>
          ) : (
            <p>
              The average squared miss is <Num>{mse.toFixed(0)}</Num>. Your worst day, {ICE_CREAM_DAYS[worst].label}{' '}
              (off by <Num>{Math.abs(errors[worst]).toFixed(0)}</Num> cones), makes up <Num>{worstShare.toFixed(0)}%</Num>{' '}
              of it on its own — one day out of {points.length}.
            </p>
          )}
        </Readout>

        <div className="space-y-1">
          <p className="text-foreground text-sm font-medium">The loss for every value of w (b stays at {b})</p>
          <p className="text-muted-foreground text-xs">
            The red dot is your line. Lower is better. Turn <span className="font-mono">w</span> and watch the dot
            slide along the curve.
          </p>
          <LossByWeight cones={cones} w={w} b={b} mode={mode} />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="lg" variant="outline" onClick={showBest} icon={<Sparkles aria-hidden />}>
            Show the lowest-MSE line
          </Button>
          <Button size="lg" variant="ghost" onClick={reset} icon={<RotateCcw aria-hidden />}>
            Reset
          </Button>
        </div>

        <TryThis
          goals={[
            { id: 'low', label: 'Use the knobs to get the MSE under 100.', done: mse < 100 },
            {
              id: 'outlier',
              label: 'Drag one day far away (more than 50 cones from the line). How much of the MSE is that one day?',
              done: Math.abs(errors[worst]) > 50 && mode === 'mse' && hasOutlier,
            },
            {
              id: 'bend',
              label: 'With that far-away day in place, press “Show the lowest-MSE line”. Does the line lean toward it?',
              done: bestWithOutlier,
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
