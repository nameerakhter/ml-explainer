import * as d3 from 'd3'
import { PlusIcon, RotateCcwIcon } from 'lucide-react'
import { useId, useMemo, useState } from 'react'

import { Axes, Legend, Num, Readout, TryThis, useChartWidth } from '../../train-test-split/-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import {
  BV_MAX_DEGREE,
  biasVarianceByDegree,
  fitSummer,
  GRID,
  measureBiasVariance,
  summer,
} from '@/lib/ml/bias-variance'
import { TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'

const FIT_HEIGHT = 260
const ERR_HEIGHT = 230
const MARGIN = { top: 24, right: 16, bottom: 44, left: 52 }
const ERR_MAX = 3500
const MAX_SUMMERS = 60

const COLORS = {
  bias: 'var(--ml-support-vector)',
  variance: 'var(--ml-class-0)',
  noise: 'var(--ml-axis)',
  total: 'var(--ml-class-1)',
}

export default function ManySummersExplorer() {
  const clipId = useId()
  const [ref, width] = useChartWidth()
  const [degree, setDegree] = useState(1)
  const [summers, setSummers] = useState(1)
  const [seen, setSeen] = useState({ stiff: false, wiggly: false, best: false })

  const curves = useMemo(
    () => Array.from({ length: summers }, (_, s) => fitSummer(s, degree)),
    [summers, degree],
  )
  const measured = measureBiasVariance(curves, degree)
  const tradeoff = useMemo(() => biasVarianceByDegree(200), [])
  const bestDegree = tradeoff.reduce((a, b) => (b.total < a.total ? b : a)).degree
  const latest = summer(summers - 1)

  const x = d3.scaleLinear().domain([TEMP_MIN, TEMP_MAX]).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([-40, 420]).range([FIT_HEIGHT - MARGIN.bottom, MARGIN.top])
  const toPath = (values: readonly number[]) =>
    d3.line()(GRID.map((temp, g) => [x(temp), y(Math.max(-200, Math.min(800, values[g])))] as [number, number])) ?? ''

  const ex = d3.scaleLinear().domain([0, BV_MAX_DEGREE]).range([MARGIN.left, width - MARGIN.right])
  const ey = d3.scaleLinear().domain([0, ERR_MAX]).range([ERR_HEIGHT - MARGIN.bottom, MARGIN.top])
  const errPath = (key: 'biasSquared' | 'variance' | 'noise' | 'total') =>
    d3
      .line<(typeof tradeoff)[number]>()
      .x((d) => ex(d.degree))
      .y((d) => ey(Math.min(ERR_MAX, d[key])))(tradeoff) ?? ''

  function record(nextDegree: number, nextSummers: number) {
    setSeen((s) => ({
      stiff: s.stiff || (nextDegree <= 1 && nextSummers >= 20),
      wiggly: s.wiggly || (nextDegree >= 8 && nextSummers >= 20),
      best: s.best || nextDegree === bestDegree,
    }))
  }

  function changeDegree(value: number) {
    setDegree(value)
    record(value, summers)
  }

  function addSummers(count: number) {
    const next = Math.min(MAX_SUMMERS, summers + count)
    setSummers(next)
    record(degree, next)
  }

  const offset = Math.sqrt(measured.biasSquared)
  const spread = Math.sqrt(measured.variance)

  return (
    <InteractivePanel
      title="Many summers, many models"
      description="Each summer gives a new 15-day notebook. The same kind of curve is trained on each one."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Days of the newest summer', color: 'var(--ml-class-0)', shape: 'circle' },
            { label: 'One summer’s curve', color: 'var(--ml-regression-line)', shape: 'band' },
            { label: 'Average of all curves', color: 'var(--ml-regression-line)', shape: 'line' },
            { label: 'Hidden true pattern', color: 'var(--ml-axis)', shape: 'dashed' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <svg width={width} height={FIT_HEIGHT} role="img" aria-label={`${summers} degree-${degree} curves, one per simulated summer`}>
            <defs>
              <clipPath id={clipId}>
                <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={FIT_HEIGHT - MARGIN.top - MARGIN.bottom} />
              </clipPath>
            </defs>
            <Axes x={x} y={y} xLabel="Temperature (°C)" yLabel="Cups sold" yTicks={[0, 100, 200, 300, 400]} />
            <g clipPath={`url(#${clipId})`}>
              {curves.map((curve, i) => (
                <path key={i} d={toPath(curve)} fill="none" stroke="var(--ml-regression-line)" strokeWidth={1.5} opacity={summers === 1 ? 0.9 : 0.25} />
              ))}
              <path d={toPath(GRID.map(trueSales))} fill="none" stroke="var(--ml-axis)" strokeWidth={2} strokeDasharray="5 4" />
              {summers > 1 ? (
                <path d={toPath(measured.meanCurve)} fill="none" stroke="var(--ml-regression-line)" strokeWidth={3.5} />
              ) : null}
              {latest.map((day, i) => (
                <circle key={i} cx={x(day.temp)} cy={y(day.sales)} r={4} fill="var(--ml-class-0)" stroke="var(--card)" strokeWidth={1} />
              ))}
            </g>
          </svg>
        </div>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="min-w-56 flex-1 space-y-2">
            <label htmlFor="bv-degree" className="block text-sm font-medium">
              Degree: <Num>{degree}</Num>
            </label>
            <Slider id="bv-degree" min={0} max={BV_MAX_DEGREE} step={1} value={[degree]} onValueChange={([value]) => changeDegree(value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" icon={<PlusIcon aria-hidden />} onClick={() => addSummers(1)} disabled={summers >= MAX_SUMMERS}>
              Another summer
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSummers(20)} disabled={summers >= MAX_SUMMERS}>
              +20 summers
            </Button>
            <Button variant="ghost" size="sm" icon={<RotateCcwIcon aria-hidden />} onClick={() => setSummers(1)}>
              Reset
            </Button>
          </div>
        </div>

        <Readout>
          {summers < 5 ? (
            <>
              <Num>{summers}</Num> {summers === 1 ? 'summer' : 'summers'} so far. One notebook shows one curve; it cannot
              show how much the curve depends on luck. Add summers to see how the curves spread.
            </>
          ) : (
            <>
              <Num>{summers}</Num> summers at degree <Num>{degree}</Num>. The average curve sits about{' '}
              <Num>{offset.toFixed(0)} cups</Num> away from the true pattern (that is the{' '}
              <strong>bias</strong>). Single curves wander about <Num>{spread.toFixed(0)} cups</Num> around their
              average (that is the <strong>variance</strong>).{' '}
              {offset > 2 * spread
                ? 'The curves agree with each other, but they agree on the wrong shape.'
                : spread > 2 * offset
                  ? 'On average the shape is right, but each single summer’s curve is far off.'
                  : 'Neither problem dominates.'}
            </>
          )}
        </Readout>

        <div className="min-w-0 space-y-2 overflow-hidden">
          <p className="text-sm font-medium">Where does a new day’s error come from? Error in squared cups, 200 summers per degree.</p>
          <Legend
            items={[
              { label: 'Bias²', color: COLORS.bias, shape: 'line' },
              { label: 'Variance', color: COLORS.variance, shape: 'line' },
              { label: 'Noise (luck, fixed)', color: COLORS.noise, shape: 'dashed' },
              { label: 'Total = sum of the three', color: COLORS.total, shape: 'line' },
            ]}
          />
          <svg width={width} height={ERR_HEIGHT} role="img" aria-label="Bias squared, variance, noise and total error for each degree">
            <Axes
              x={ex}
              y={ey}
              xLabel="Degree"
              xTicks={d3.range(0, BV_MAX_DEGREE + 1, 2)}
              yTicks={[0, 1000, 2000, 3000]}
              yFormat={(v) => (v === 0 ? '0' : `${v / 1000}k`)}
            />
            <path d={errPath('noise')} fill="none" stroke={COLORS.noise} strokeWidth={1.5} strokeDasharray="5 4" />
            <path d={errPath('biasSquared')} fill="none" stroke={COLORS.bias} strokeWidth={2.5} />
            <path d={errPath('variance')} fill="none" stroke={COLORS.variance} strokeWidth={2.5} />
            <path d={errPath('total')} fill="none" stroke={COLORS.total} strokeWidth={3} />
            {tradeoff.map((d) =>
              d.total > ERR_MAX ? (
                <g key={d.degree}>
                  <path d={`M${ex(d.degree) - 5} ${ey(ERR_MAX) + 4} L${ex(d.degree)} ${ey(ERR_MAX) - 4} L${ex(d.degree) + 5} ${ey(ERR_MAX) + 4} Z`} fill={COLORS.total} />
                  <text x={ex(d.degree)} y={ey(ERR_MAX) - 8} textAnchor="middle" className="fill-ml-class-1 text-[10px] font-semibold">
                    {d.total >= 10000 ? `${Math.round(d.total / 1000)}k` : `${(d.total / 1000).toFixed(1)}k`}
                  </text>
                </g>
              ) : null,
            )}
            <line x1={ex(degree)} x2={ex(degree)} y1={ey(0)} y2={ey(ERR_MAX)} stroke="var(--ml-axis)" strokeDasharray="2 3" />
            <circle cx={ex(degree)} cy={ey(Math.min(ERR_MAX, tradeoff[degree].total))} r={5} fill={COLORS.total} />
            <text x={ex(bestDegree)} y={ey(tradeoff[bestDegree].total) - 10} textAnchor="middle" className="fill-ml-class-1 text-[10px] font-semibold">
              sweet spot
            </text>
          </svg>
        </div>

        <TryThis
          goals={[
            { label: 'At degree 0 or 1, add at least 20 summers. Do the curves agree? Are they right?', done: seen.stiff },
            { label: 'At degree 8 or more, add at least 20 summers. What happens to the spread?', done: seen.wiggly },
            { label: 'Find the degree with the lowest total error.', done: seen.best },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
