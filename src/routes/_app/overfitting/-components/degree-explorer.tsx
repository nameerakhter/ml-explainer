import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Checkbox } from '@/components/ui/checkbox'
import { DataPoint, Legend, ParamSlider, Plot, PlotFunction } from '@/components/viz'
import { FUTURE_DAYS, SMALL_TRAIN_DAYS, TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'
import { fitAllDegrees, fitZone, MAX_DEGREE, type FitZone } from '@/lib/ml/overfitting'
import { cn } from '@/lib/utils'

const ERR_MAX = 150
/** Only a sample of future days is drawn, to keep the chart readable. */
const SHOWN_FUTURE = FUTURE_DAYS.filter((_, i) => i % 5 === 0)

const ZONE_TEXT: Record<FitZone, { label: string; className: string }> = {
  underfit: { label: 'Underfitting', className: 'bg-viz-highlight/25 text-foreground' },
  'about-right': { label: 'About right', className: 'bg-success/20 text-foreground' },
  overfit: { label: 'Overfitting', className: 'bg-viz-error/20 text-foreground' },
}

export default function DegreeExplorer() {
  const [degree, setDegree] = useState(1)
  const [showFuture, setShowFuture] = useState(false)
  const [visited, setVisited] = useState<Set<number>>(() => new Set([1]))
  const fits = useMemo(() => fitAllDegrees(), [])
  const fit = fits[degree]
  const zone = fitZone(fits, degree)
  const best = fits.reduce((a, b) => (b.testMiss < a.testMiss ? b : a))

  function change(value: number) {
    setDegree(value)
    setVisited((prev) => new Set(prev).add(value))
  }

  function reset() {
    setDegree(1)
    setShowFuture(false)
    setVisited(new Set([1]))
  }

  const reachedBest = visited.has(best.degree)
  const reachedLowTrain = [...visited].some((d) => fits[d].trainMiss < 15)
  const reachedUnderfit = visited.has(0)

  return (
    <Playground
      title="Bend the curve"
      description="Raise the degree to let the curve bend more. It is trained on the same 15 days every time."
      onReset={reset}
      legend={[
        { label: '15 training days', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Future days (test)', color: 'var(--viz-highlight)', shape: 'square' },
        { label: 'Model’s curve', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Hidden true pattern', color: 'var(--viz-axis)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
            <span className={cn('mr-2 inline-block rounded-md px-2 py-0.5 text-xs font-semibold', ZONE_TEXT[zone].className)}>
              {ZONE_TEXT[zone].label}
            </span>
            Degree <Value>{degree}</Value> misses the training days by <Value>{fit.trainMiss.toFixed(0)} cups</Value>{' '}
            and future days by <Value>{fit.testMiss.toFixed(0)} cups</Value>.{' '}
            {zone === 'underfit'
              ? 'The curve is too stiff to follow the rise and dip, so it misses both sets by a lot.'
              : zone === 'about-right'
                ? degree === best.degree
                  ? 'This is the lowest test error of all degrees: the curve follows the pattern and ignores most of the noise.'
                  : 'The curve follows the pattern; the gap between the two errors is small.'
                : 'The curve bends to reach individual training days. It learned their noise, so future days pay the price.'}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Degree"
            description="Higher means the curve may bend more times."
            min={0}
            max={MAX_DEGREE}
            step={1}
            value={degree}
            onChange={change}
            valueText={(v) => `degree ${v}`}
          />
          <label className="flex items-center gap-2 self-end text-sm">
            <Checkbox checked={showFuture} onCheckedChange={(checked) => setShowFuture(checked === true)} />
            Show future days
          </label>
        </>
      }
      footer={
        <>
          <TryThis done={reachedBest}>Find the degree with the lowest test error.</TryThis>
          <TryThis done={reachedLowTrain}>Get the training error below 15 cups. What happens to the test error?</TryThis>
          <TryThis done={reachedUnderfit}>Go back to degree 0: a flat line. Which kind of mistake is that?</TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <Plot
          label={`Degree ${degree} curve fitted to 15 days of ice-cream sales`}
          xDomain={[TEMP_MIN, TEMP_MAX]}
          yDomain={[-40, 420]}
          xLabel="Temperature (°C)"
          yLabel="Cups sold"
        >
          <PlotFunction fn={trueSales} color="var(--viz-axis)" strokeWidth={1.5} dashed samples={150} />
          {showFuture
            ? SHOWN_FUTURE.map((day, i) => (
                <DataPoint key={i} x={day.temp} y={day.sales} shape="square" color="var(--viz-highlight)" radius={4} opacity={0.7} />
              ))
            : null}
          <PlotFunction fn={(t) => Math.max(-200, Math.min(800, fit.predict(t)))} samples={300} />
          {SMALL_TRAIN_DAYS.map((day, i) => (
            <DataPoint key={i} x={day.temp} y={day.sales} radius={5} />
          ))}
        </Plot>

        <div className="flex min-w-0 flex-col gap-2">
          <Legend
            items={[
              { label: 'Training error', color: 'var(--viz-data)', shape: 'line' },
              { label: 'Test error (future days)', color: 'var(--viz-highlight)', shape: 'dashed' },
            ]}
          />
          <Plot
            label="Training and test error for every degree"
            xDomain={[0, MAX_DEGREE]}
            yDomain={[0, ERR_MAX]}
            xLabel="Degree"
            yLabel="Typical miss (cups)"
            xTicks={6}
            aspectRatio={2.2}
            minHeight={200}
            margin={{ top: 20 }}
          >
            {({ x, y }) => {
              const line = (key: 'trainMiss' | 'testMiss') =>
                d3
                  .line<(typeof fits)[number]>()
                  .x((d) => x(d.degree))
                  .y((d) => y(Math.min(ERR_MAX, d[key])))(fits) ?? ''
              return (
                <>
                  <path d={line('trainMiss')} fill="none" stroke="var(--viz-data)" strokeWidth={2.5} />
                  <path d={line('testMiss')} fill="none" stroke="var(--viz-highlight)" strokeWidth={2.5} strokeDasharray="6 5" />
                  {fits.map((f) =>
                    f.testMiss > ERR_MAX ? (
                      <g key={f.degree}>
                        <path
                          d={`M${x(f.degree) - 5} ${y(ERR_MAX) + 4} L${x(f.degree)} ${y(ERR_MAX) - 4} L${x(f.degree) + 5} ${y(ERR_MAX) + 4} Z`}
                          fill="var(--viz-highlight)"
                        />
                        <text x={x(f.degree)} y={y(ERR_MAX) - 8} textAnchor="middle" className="fill-foreground text-[10px] font-semibold">
                          {f.testMiss.toFixed(0)}
                        </text>
                      </g>
                    ) : null,
                  )}
                  <line x1={x(degree)} x2={x(degree)} y1={y(0)} y2={y(ERR_MAX)} stroke="var(--viz-axis)" strokeDasharray="2 3" />
                  <circle cx={x(degree)} cy={y(Math.min(ERR_MAX, fit.trainMiss))} r={5} fill="var(--viz-data)" />
                  <circle cx={x(degree)} cy={y(Math.min(ERR_MAX, fit.testMiss))} r={5} fill="var(--viz-highlight)" />
                </>
              )
            }}
          </Plot>
        </div>
      </div>
    </Playground>
  )
}
