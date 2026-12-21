import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { DataPoint, Legend, ParamSlider, Plot, PlotFunction } from '@/components/viz'
import { SMALL_TRAIN_DAYS, TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'
import { LAMBDA_EXPONENTS, regularizationPath, REG_DEGREE, type Penalty } from '@/lib/ml/regularization'
import { cn } from '@/lib/utils'

const ERR_MAX = 130
const SUPERSCRIPTS = ['¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰', '¹¹', '¹²']
const WEIGHT_TICKS = [-1000, -10, 10, 1000]
const WEIGHT_MAX = 5000

const PENALTY_LABEL: Record<Penalty, string> = { l2: 'L2 (ridge)', l1: 'L1 (lasso)' }

function formatLambda(exponent: number) {
  const value = 10 ** exponent
  if (value >= 1) return value.toFixed(value >= 10 ? 0 : 1)
  if (value >= 0.001) return value.toPrecision(2)
  return `10^${exponent.toFixed(2).replace(/\.?0+$/, '')}`
}

const symlog = d3.scaleSymlog().constant(1).domain([-WEIGHT_MAX, WEIGHT_MAX]).range([-1, 1])

export default function LambdaExplorer() {
  const [penalty, setPenalty] = useState<Penalty>('l2')
  const [index, setIndex] = useState(0)
  const [goals, setGoals] = useState({ best: false, sparse: false, flat: false })
  const paths = useMemo(() => ({ l2: regularizationPath('l2'), l1: regularizationPath('l1') }), [])
  const path = paths[penalty]
  const fit = path[index]
  const bestIndex = path.reduce((b, f, i) => (f.testMiss < path[b].testMiss ? i : b), 0)
  const zeros = fit.weights.filter((w) => w === 0).length
  const largest = Math.max(...fit.weights.map(Math.abs))

  function update(nextPenalty: Penalty, nextIndex: number) {
    const nextPath = paths[nextPenalty]
    const nextBest = nextPath.reduce((b, f, i) => (f.testMiss < nextPath[b].testMiss ? i : b), 0)
    const next = nextPath[nextIndex]
    setGoals((g) => ({
      best: g.best || next.testMiss <= nextPath[nextBest].testMiss + 2,
      sparse: g.sparse || (nextPenalty === 'l1' && next.weights.filter((w) => w === 0).length >= 6),
      flat: g.flat || nextIndex === LAMBDA_EXPONENTS.length - 1,
    }))
  }

  function reset() {
    setPenalty('l2')
    setIndex(0)
    setGoals({ best: false, sparse: false, flat: false })
  }

  const exponent = LAMBDA_EXPONENTS[index]
  const strength = index === 0 ? 'almost no' : fit.trainMiss > 60 ? 'a very strong' : index > bestIndex ? 'a strong' : 'a light'

  return (
    <Playground
      title="Turn up the penalty"
      description={`A degree-${REG_DEGREE} curve on the 15 training days. λ sets how much big weights cost.`}
      onReset={reset}
      legend={[
        { label: 'Training day', color: 'var(--viz-data)', shape: 'circle' },
        { label: 'Regularized curve', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Hidden true pattern', color: 'var(--viz-axis)', shape: 'dashed' },
      ]}
      readout={
        <Readout>
          <p>
            With {strength} {PENALTY_LABEL[penalty]} penalty, the curve misses training days by{' '}
            <Value>{fit.trainMiss.toFixed(0)} cups</Value> and future days by <Value>{fit.testMiss.toFixed(0)} cups</Value>.
            The largest weight is <Value>{largest < 1 ? largest.toFixed(2) : largest.toFixed(0)}</Value>
            {penalty === 'l1' ? (
              <>
                , and <Value>{zeros}</Value> of the 12 weights are exactly zero
                {zeros > 0 ? ': those powers of temperature are switched off.' : '.'}
              </>
            ) : (
              <>. L2 shrinks every weight but sets none of them to exactly zero.</>
            )}{' '}
            {index === bestIndex ? 'This is the lowest test error on the slider.' : null}
          </p>
        </Readout>
      }
      controls={
        <>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <span id="reg-penalty-type" className="text-sm font-medium">
              Penalty type
            </span>
            <div role="group" aria-labelledby="reg-penalty-type" className="flex w-fit rounded-lg border p-0.5">
              {(['l2', 'l1'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={penalty === kind}
                  onClick={() => {
                    setPenalty(kind)
                    update(kind, index)
                  }}
                  className={cn(
                    'rounded-md px-3 py-1 text-sm transition-colors',
                    penalty === kind ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                  )}
                >
                  {PENALTY_LABEL[kind]}
                </button>
              ))}
            </div>
          </div>
          <ParamSlider
            className="sm:col-span-2"
            label="Penalty strength λ"
            description="Left: tiny, the curve is free to wiggle. Right: huge, the curve is a flat line. Each step multiplies λ by about 1.8; four steps make ×10."
            min={0}
            max={LAMBDA_EXPONENTS.length - 1}
            step={1}
            value={index}
            onChange={(value) => {
              setIndex(value)
              update(penalty, value)
            }}
            format={(v) => formatLambda(LAMBDA_EXPONENTS[v])}
            valueText={(v) => `lambda ${formatLambda(LAMBDA_EXPONENTS[v]).replace('^', ' to the power ')}`}
          />
        </>
      }
      footer={
        <>
          <TryThis done={goals.best}>Find a λ where the test error is within 2 cups of its lowest value.</TryThis>
          <TryThis done={goals.sparse}>Switch to L1 and make at least 6 weights exactly zero.</TryThis>
          <TryThis done={goals.flat}>Push λ all the way up. What kind of mistake is the flat line?</TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <Plot
          label={`Degree ${REG_DEGREE} curve with ${PENALTY_LABEL[penalty]} penalty`}
          xDomain={[TEMP_MIN, TEMP_MAX]}
          yDomain={[-40, 420]}
          xLabel="Temperature (°C)"
          yLabel="Cups sold"
        >
          <PlotFunction fn={trueSales} color="var(--viz-axis)" strokeWidth={1.5} dashed samples={150} />
          <PlotFunction fn={(t) => Math.max(-200, Math.min(800, fit.predict(t)))} samples={300} />
          {SMALL_TRAIN_DAYS.map((day, i) => (
            <DataPoint key={i} x={day.temp} y={day.sales} radius={4.5} />
          ))}
        </Plot>

        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-medium">The 12 weights (one per power of temperature)</p>
          <p className="text-xs text-muted-foreground">
            Bar height uses a squashed scale so that tiny and huge weights both show. An empty slot means the weight
            is exactly 0.
          </p>
          <Legend
            items={[
              { label: 'Positive weight', color: 'var(--viz-model)', shape: 'square' },
              { label: 'Negative weight', color: 'var(--viz-error)', shape: 'square' },
            ]}
          />
          <Plot
            label="Bar chart of the 12 weights"
            xDomain={[0, REG_DEGREE]}
            yDomain={[-1, 1]}
            axes={false}
            grid={false}
            aspectRatio={2.6}
            minHeight={170}
            margin={{ left: 44, bottom: 24 }}
          >
            {({ x, y, margin, innerWidth }) => {
              const band = innerWidth / REG_DEGREE
              return (
                <>
                  <line x1={margin.left} x2={margin.left + innerWidth} y1={y(0)} y2={y(0)} stroke="var(--viz-axis)" />
                  {WEIGHT_TICKS.map((tick) => (
                    <g key={tick}>
                      <line x1={margin.left} x2={margin.left + innerWidth} y1={y(symlog(tick))} y2={y(symlog(tick))} stroke="var(--viz-grid)" />
                      <text x={margin.left - 6} y={y(symlog(tick))} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[10px]">
                        {tick > 0 ? `+${tick}` : tick}
                      </text>
                    </g>
                  ))}
                  {fit.weights.map((w, j) => {
                    const left = x(j) + band * 0.125
                    const barWidth = band * 0.75
                    return (
                      <g key={j}>
                        {w !== 0 ? (
                          <rect
                            x={left}
                            width={barWidth}
                            y={Math.min(y(symlog(w)), y(0))}
                            height={Math.max(1, Math.abs(y(symlog(w)) - y(0)))}
                            fill={w > 0 ? 'var(--viz-model)' : 'var(--viz-error)'}
                            rx={2}
                          />
                        ) : (
                          <rect x={left} width={barWidth} y={y(0) - 3} height={6} fill="none" stroke="var(--viz-axis)" strokeDasharray="2 2" />
                        )}
                        <text x={left + barWidth / 2} y={y(-1) + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                          x{SUPERSCRIPTS[j]}
                        </text>
                      </g>
                    )
                  })}
                </>
              )
            }}
          </Plot>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <Legend
            items={[
              { label: 'Training error', color: 'var(--viz-data)', shape: 'line' },
              { label: 'Test error (future days)', color: 'var(--viz-highlight)', shape: 'dashed' },
            ]}
          />
          <Plot
            label="Training and test error for every penalty strength"
            xDomain={[LAMBDA_EXPONENTS[0], LAMBDA_EXPONENTS[LAMBDA_EXPONENTS.length - 1]]}
            yDomain={[0, ERR_MAX]}
            xLabel="Penalty strength λ (log scale: each tick is ×100)"
            yLabel="Typical miss (cups)"
            xTicks={5}
            xTickFormat={(v) => (v === 0 ? '1' : v > 0 ? `${10 ** v}` : `10⁻${String(-v).replace('2', '²').replace('4', '⁴').replace('6', '⁶')}`)}
            aspectRatio={2.2}
            minHeight={200}
          >
            {({ x, y }) => {
              const line = (key: 'trainMiss' | 'testMiss') =>
                d3
                  .line<(typeof path)[number]>()
                  .x((_, i) => x(LAMBDA_EXPONENTS[i]))
                  .y((d) => y(Math.min(ERR_MAX, d[key])))(path) ?? ''
              return (
                <>
                  <path d={line('trainMiss')} fill="none" stroke="var(--viz-data)" strokeWidth={2.5} />
                  <path d={line('testMiss')} fill="none" stroke="var(--viz-highlight)" strokeWidth={2.5} strokeDasharray="6 5" />
                  <line x1={x(exponent)} x2={x(exponent)} y1={y(0)} y2={y(ERR_MAX)} stroke="var(--viz-axis)" strokeDasharray="2 3" />
                  <circle cx={x(exponent)} cy={y(Math.min(ERR_MAX, fit.trainMiss))} r={5} fill="var(--viz-data)" />
                  <circle cx={x(exponent)} cy={y(Math.min(ERR_MAX, fit.testMiss))} r={5} fill="var(--viz-highlight)" />
                </>
              )
            }}
          </Plot>
        </div>
      </div>
    </Playground>
  )
}
