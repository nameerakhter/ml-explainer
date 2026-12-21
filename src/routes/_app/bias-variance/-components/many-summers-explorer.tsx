import * as d3 from 'd3'
import { PlusIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { DataPoint, Legend, ParamSlider, Plot } from '@/components/viz'
import {
  BV_MAX_DEGREE,
  biasVarianceByDegree,
  fitSummer,
  GRID,
  measureBiasVariance,
  summer,
} from '@/lib/ml/bias-variance'
import { TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'

const ERR_MAX = 3500
const MAX_SUMMERS = 60

const COLORS = {
  bias: 'var(--viz-gradient)',
  variance: 'var(--viz-model)',
  noise: 'var(--viz-axis)',
  total: 'var(--viz-error)',
}

export default function ManySummersExplorer() {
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

  function reset() {
    setDegree(1)
    setSummers(1)
    setSeen({ stiff: false, wiggly: false, best: false })
  }

  const offset = Math.sqrt(measured.biasSquared)
  const spread = Math.sqrt(measured.variance)

  return (
    <Playground
      title="Many summers, many models"
      description="Each summer gives a new 15-day notebook. The same kind of curve is trained on each one."
      onReset={reset}
      legend={[
        { label: 'Days of the newest summer', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'One summer’s curve', color: 'var(--viz-model)', shape: 'area' },
        { label: 'Average of all curves', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Hidden true pattern', color: 'var(--viz-axis)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
            {summers < 5 ? (
              <>
                <Value>{summers}</Value> {summers === 1 ? 'summer' : 'summers'} so far. One notebook shows one
                curve; it cannot show how much the curve depends on luck. Add summers to see how the curves spread.
              </>
            ) : (
              <>
                <Value>{summers}</Value> summers at degree <Value>{degree}</Value>. The average curve sits about{' '}
                <Value>{offset.toFixed(0)} cups</Value> away from the true pattern (that is the{' '}
                <strong>bias</strong>). Single curves wander about <Value>{spread.toFixed(0)} cups</Value> around
                their average (that is the <strong>variance</strong>).{' '}
                {offset > 2 * spread
                  ? 'The curves agree with each other, but they agree on the wrong shape.'
                  : spread > 2 * offset
                    ? 'On average the shape is right, but each single summer’s curve is far off.'
                    : 'Neither problem dominates.'}
              </>
            )}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Degree"
            description="How many bends each curve may have."
            min={0}
            max={BV_MAX_DEGREE}
            step={1}
            value={degree}
            onChange={changeDegree}
            valueText={(v) => `degree ${v}`}
          />
          <div className="flex flex-wrap items-end gap-2">
            <Button variant="outline" size="sm" icon={<PlusIcon aria-hidden />} onClick={() => addSummers(1)} disabled={summers >= MAX_SUMMERS}>
              Another summer
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSummers(20)} disabled={summers >= MAX_SUMMERS}>
              +20 summers
            </Button>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={seen.stiff}>At degree 0 or 1, add at least 20 summers. Do the curves agree? Are they right?</TryThis>
          <TryThis done={seen.wiggly}>At degree 8 or more, add at least 20 summers. What happens to the spread?</TryThis>
          <TryThis done={seen.best}>Find the degree with the lowest total error.</TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <Plot
          label={`${summers} degree-${degree} curves, one per simulated summer`}
          xDomain={[TEMP_MIN, TEMP_MAX]}
          yDomain={[-40, 420]}
          xLabel="Temperature (°C)"
          yLabel="Cups sold"
        >
          {({ x, y, clipPath }) => {
            const toPath = (values: readonly number[]) =>
              d3.line()(GRID.map((temp, g) => [x(temp), y(Math.max(-200, Math.min(800, values[g])))] as [number, number])) ?? ''
            return (
              <g clipPath={clipPath}>
                {curves.map((curve, i) => (
                  <path key={i} d={toPath(curve)} fill="none" stroke="var(--viz-model)" strokeWidth={1.5} opacity={summers === 1 ? 0.9 : 0.25} />
                ))}
                <path d={toPath(GRID.map(trueSales))} fill="none" stroke="var(--viz-axis)" strokeWidth={2} strokeDasharray="5 4" />
                {summers > 1 ? <path d={toPath(measured.meanCurve)} fill="none" stroke="var(--viz-model)" strokeWidth={3.5} /> : null}
                {latest.map((day, i) => (
                  <DataPoint key={i} x={day.temp} y={day.sales} radius={4} />
                ))}
              </g>
            )
          }}
        </Plot>

        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-sm font-medium">Where does a new day’s error come from? Error in squared cups, 200 summers per degree.</p>
          <Legend
            items={[
              { label: 'Bias²', color: COLORS.bias, shape: 'line' },
              { label: 'Variance', color: COLORS.variance, shape: 'line' },
              { label: 'Noise (luck, fixed)', color: COLORS.noise, shape: 'dashed' },
              { label: 'Total = sum of the three', color: COLORS.total, shape: 'line' },
            ]}
          />
          <Plot
            label="Bias squared, variance, noise and total error for each degree"
            xDomain={[0, BV_MAX_DEGREE]}
            yDomain={[0, ERR_MAX]}
            xLabel="Degree"
            yTicks={4}
            xTicks={6}
            yTickFormat={(v) => (v === 0 ? '0' : `${v / 1000}k`)}
            aspectRatio={2.2}
            minHeight={200}
            margin={{ top: 20 }}
          >
            {({ x, y }) => {
              const line = (key: 'biasSquared' | 'variance' | 'noise' | 'total') =>
                d3
                  .line<(typeof tradeoff)[number]>()
                  .x((d) => x(d.degree))
                  .y((d) => y(Math.min(ERR_MAX, d[key])))(tradeoff) ?? ''
              return (
                <>
                  <path d={line('noise')} fill="none" stroke={COLORS.noise} strokeWidth={1.5} strokeDasharray="5 4" />
                  <path d={line('biasSquared')} fill="none" stroke={COLORS.bias} strokeWidth={2.5} />
                  <path d={line('variance')} fill="none" stroke={COLORS.variance} strokeWidth={2.5} />
                  <path d={line('total')} fill="none" stroke={COLORS.total} strokeWidth={3} />
                  {tradeoff.map((d) =>
                    d.total > ERR_MAX ? (
                      <g key={d.degree}>
                        <path
                          d={`M${x(d.degree) - 5} ${y(ERR_MAX) + 4} L${x(d.degree)} ${y(ERR_MAX) - 4} L${x(d.degree) + 5} ${y(ERR_MAX) + 4} Z`}
                          fill={COLORS.total}
                        />
                        <text x={x(d.degree)} y={y(ERR_MAX) - 8} textAnchor="middle" className="fill-foreground text-[10px] font-semibold">
                          {d.total >= 10000 ? `${Math.round(d.total / 1000)}k` : `${(d.total / 1000).toFixed(1)}k`}
                        </text>
                      </g>
                    ) : null,
                  )}
                  <line x1={x(degree)} x2={x(degree)} y1={y(0)} y2={y(ERR_MAX)} stroke="var(--viz-axis)" strokeDasharray="2 3" />
                  <circle cx={x(degree)} cy={y(Math.min(ERR_MAX, tradeoff[degree].total))} r={5} fill={COLORS.total} />
                  <text x={x(bestDegree)} y={y(tradeoff[bestDegree].total) + 18} textAnchor="middle" className="fill-foreground text-[10px] font-semibold">
                    sweet spot
                  </text>
                </>
              )
            }}
          </Plot>
        </div>
      </div>
    </Playground>
  )
}
