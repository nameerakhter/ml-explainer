import * as d3 from 'd3'
import { useId, useMemo, useState } from 'react'

import { Axes, Legend, Num, Readout, SquareMark, TryThis, useChartWidth } from '../../train-test-split/-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { FUTURE_DAYS, SMALL_TRAIN_DAYS, TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'
import { fitAllDegrees, fitZone, MAX_DEGREE, type FitZone } from '@/lib/ml/overfitting'
import { cn } from '@/lib/utils'

const FIT_HEIGHT = 260
const ERR_HEIGHT = 220
const MARGIN = { top: 24, right: 16, bottom: 44, left: 44 }
const ERR_MAX = 150
/** Only a sample of future days is drawn, to keep the chart readable. */
const SHOWN_FUTURE = FUTURE_DAYS.filter((_, i) => i % 5 === 0)

const ZONE_TEXT: Record<FitZone, { label: string; className: string }> = {
  underfit: { label: 'Underfitting', className: 'bg-ml-margin/25 text-foreground' },
  'about-right': { label: 'About right', className: 'bg-ml-decision-boundary/20 text-foreground' },
  overfit: { label: 'Overfitting', className: 'bg-ml-class-1/20 text-foreground' },
}

export default function DegreeExplorer() {
  const clipId = useId()
  const [ref, width] = useChartWidth()
  const [degree, setDegree] = useState(1)
  const [showFuture, setShowFuture] = useState(false)
  const [visited, setVisited] = useState<Set<number>>(() => new Set([1]))
  const fits = useMemo(() => fitAllDegrees(), [])
  const fit = fits[degree]
  const zone = fitZone(fits, degree)
  const best = fits.reduce((a, b) => (b.testMiss < a.testMiss ? b : a))

  const x = d3.scaleLinear().domain([TEMP_MIN, TEMP_MAX]).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([-40, 420]).range([FIT_HEIGHT - MARGIN.bottom, MARGIN.top])
  const curve = (predict: (t: number) => number) =>
    d3.line()(
      d3.range(TEMP_MIN, TEMP_MAX + 0.001, 0.05).map((t) => [x(t), y(Math.max(-200, Math.min(800, predict(t))))] as [number, number]),
    ) ?? ''

  const ex = d3.scaleLinear().domain([0, MAX_DEGREE]).range([MARGIN.left, width - MARGIN.right])
  const ey = d3.scaleLinear().domain([0, ERR_MAX]).range([ERR_HEIGHT - MARGIN.bottom, MARGIN.top])
  const errLine = (key: 'trainMiss' | 'testMiss') =>
    d3
      .line<(typeof fits)[number]>()
      .x((d) => ex(d.degree))
      .y((d) => ey(Math.min(ERR_MAX, d[key])))(fits) ?? ''

  function change(value: number) {
    setDegree(value)
    setVisited((prev) => new Set(prev).add(value))
  }

  const reachedBest = visited.has(best.degree)
  const reachedLowTrain = [...visited].some((d) => fits[d].trainMiss < 15)
  const reachedUnderfit = visited.has(0)

  return (
    <InteractivePanel
      title="Bend the curve"
      description="Raise the degree to let the curve bend more. It is trained on the same 15 days every time."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: '15 training days', color: 'var(--ml-class-0)', shape: 'circle' },
            { label: 'Future days (test)', color: 'var(--ml-class-1)', shape: 'square' },
            { label: 'Model’s curve', color: 'var(--ml-regression-line)', shape: 'line' },
            { label: 'Hidden true pattern', color: 'var(--ml-axis)', shape: 'dashed' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <svg width={width} height={FIT_HEIGHT} role="img" aria-label={`Degree ${degree} curve fitted to 15 days of ice-cream sales`}>
            <defs>
              <clipPath id={clipId}>
                <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={FIT_HEIGHT - MARGIN.top - MARGIN.bottom} />
              </clipPath>
            </defs>
            <Axes x={x} y={y} xLabel="Temperature (°C)" yLabel="Cups sold" yTicks={[0, 100, 200, 300, 400]} />
            <g clipPath={`url(#${clipId})`}>
              <path d={curve(trueSales)} fill="none" stroke="var(--ml-axis)" strokeWidth={1.5} strokeDasharray="5 4" />
              {showFuture
                ? SHOWN_FUTURE.map((day, i) => (
                  <SquareMark key={i} cx={x(day.temp)} cy={y(day.sales)} size={7} color="var(--ml-class-1)" opacity={0.7} />
                ))
                : null}
              <path d={curve(fit.predict)} fill="none" stroke="var(--ml-regression-line)" strokeWidth={2.5} />
              {SMALL_TRAIN_DAYS.map((day, i) => (
                <circle key={i} cx={x(day.temp)} cy={y(day.sales)} r={5} fill="var(--ml-class-0)" stroke="var(--card)" strokeWidth={1} />
              ))}
            </g>
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="min-w-56 flex-1 space-y-2">
            <label htmlFor="degree" className="block text-sm font-medium">
              Degree (how many bends the curve may make): <Num>{degree}</Num>
            </label>
            <Slider id="degree" min={0} max={MAX_DEGREE} step={1} value={[degree]} onValueChange={([value]) => change(value)} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={showFuture} onCheckedChange={(checked) => setShowFuture(checked === true)} />
            Show future days
          </label>
        </div>

        <div className="min-w-0 space-y-2 overflow-hidden">
          <Legend
            items={[
              { label: 'Training error', color: 'var(--ml-class-0)', shape: 'line' },
              { label: 'Test error (future days)', color: 'var(--ml-class-1)', shape: 'dashed' },
            ]}
          />
          <svg width={width} height={ERR_HEIGHT} role="img" aria-label="Training and test error for every degree">
            <Axes
              x={ex}
              y={ey}
              xLabel="Degree"
              yLabel="Typical miss (cups)"
              xTicks={d3.range(0, MAX_DEGREE + 1, 2)}
              yTicks={[0, 50, 100, 150]}
            />
            <path d={errLine('trainMiss')} fill="none" stroke="var(--ml-class-0)" strokeWidth={2.5} />
            <path d={errLine('testMiss')} fill="none" stroke="var(--ml-class-1)" strokeWidth={2.5} strokeDasharray="6 3" />
            {fits.map((f) =>
              f.testMiss > ERR_MAX ? (
                <g key={f.degree}>
                  <path d={`M${ex(f.degree) - 5} ${ey(ERR_MAX) + 4} L${ex(f.degree)} ${ey(ERR_MAX) - 4} L${ex(f.degree) + 5} ${ey(ERR_MAX) + 4} Z`} fill="var(--ml-class-1)" />
                  <text x={ex(f.degree)} y={ey(ERR_MAX) - 8} textAnchor="middle" className="fill-ml-class-1 text-[10px] font-semibold">
                    {f.testMiss.toFixed(0)}
                  </text>
                </g>
              ) : null,
            )}
            <line x1={ex(degree)} x2={ex(degree)} y1={ey(0)} y2={ey(ERR_MAX)} stroke="var(--ml-axis)" strokeDasharray="2 3" />
            <circle cx={ex(degree)} cy={ey(Math.min(ERR_MAX, fit.trainMiss))} r={5} fill="var(--ml-class-0)" />
            <circle cx={ex(degree)} cy={ey(Math.min(ERR_MAX, fit.testMiss))} r={5} fill="var(--ml-class-1)" />
          </svg>
        </div>

        <Readout>
          <span className={cn('mr-2 inline-block rounded-md px-2 py-0.5 text-xs font-semibold', ZONE_TEXT[zone].className)}>
            {ZONE_TEXT[zone].label}
          </span>
          Degree <Num>{degree}</Num> misses the training days by <Num>{fit.trainMiss.toFixed(0)} cups</Num> and
          future days by <Num>{fit.testMiss.toFixed(0)} cups</Num>.{' '}
          {zone === 'underfit'
            ? 'The curve is too stiff to follow the rise and dip, so it misses both sets by a lot.'
            : zone === 'about-right'
              ? degree === best.degree
                ? 'This is the lowest test error of all degrees: the curve follows the pattern and ignores most of the noise.'
                : 'The curve follows the pattern; the gap between the two errors is small.'
              : 'The curve bends to reach individual training days. It learned their noise, so future days pay the price.'}
        </Readout>

        <TryThis
          goals={[
            { label: 'Find the degree with the lowest test error.', done: reachedBest },
            { label: 'Get the training error below 15 cups. What happens to the test error?', done: reachedLowTrain },
            { label: 'Go back to degree 0: a flat line. Which kind of mistake is that?', done: reachedUnderfit },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
