import * as d3 from 'd3'
import { useId, useMemo, useState } from 'react'

import { Axes, LabeledSlider, Legend, Num, Readout, TryThis, useChartWidth } from '../../train-test-split/-track-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { SMALL_TRAIN_DAYS, TEMP_MAX, TEMP_MIN, trueSales } from '@/lib/ml/datasets/ice-cream-sales'
import { LAMBDA_EXPONENTS, regularizationPath, REG_DEGREE, type Penalty } from '@/lib/ml/regularization'
import { cn } from '@/lib/utils'

const FIT_HEIGHT = 240
const BAR_HEIGHT = 180
const ERR_HEIGHT = 200
const MARGIN = { top: 24, right: 16, bottom: 44, left: 48 }
const ERR_MAX = 130
const SUPERSCRIPTS = ['¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰', '¹¹', '¹²']

const PENALTY_LABEL: Record<Penalty, string> = { l2: 'L2 (ridge)', l1: 'L1 (lasso)' }

function formatLambda(exponent: number) {
  const value = 10 ** exponent
  if (value >= 1) return value.toFixed(value >= 10 ? 0 : 1)
  if (value >= 0.001) return value.toPrecision(2)
  return `10^${exponent.toFixed(2).replace(/\.?0+$/, '')}`
}

export default function LambdaExplorer() {
  const clipId = useId()
  const [ref, width] = useChartWidth()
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

  const x = d3.scaleLinear().domain([TEMP_MIN, TEMP_MAX]).range([MARGIN.left, width - MARGIN.right])
  const y = d3.scaleLinear().domain([-40, 420]).range([FIT_HEIGHT - MARGIN.bottom, MARGIN.top])
  const curve = (predict: (t: number) => number) =>
    d3.line()(
      d3.range(TEMP_MIN, TEMP_MAX + 0.001, 0.05).map((t) => [x(t), y(Math.max(-200, Math.min(800, predict(t))))] as [number, number]),
    ) ?? ''

  const bx = d3.scaleBand<number>().domain(d3.range(REG_DEGREE)).range([MARGIN.left, width - MARGIN.right]).padding(0.25)
  const by = d3.scaleSymlog().constant(1).domain([-5000, 5000]).range([BAR_HEIGHT - 28, 12])

  const ex = d3
    .scaleLinear()
    .domain([LAMBDA_EXPONENTS[0], LAMBDA_EXPONENTS[LAMBDA_EXPONENTS.length - 1]])
    .range([MARGIN.left, width - MARGIN.right])
  const ey = d3.scaleLinear().domain([0, ERR_MAX]).range([ERR_HEIGHT - MARGIN.bottom, MARGIN.top])
  const errPath = (key: 'trainMiss' | 'testMiss') =>
    d3
      .line<(typeof path)[number]>()
      .x((_, i) => ex(LAMBDA_EXPONENTS[i]))
      .y((d) => ey(Math.min(ERR_MAX, d[key])))(path) ?? ''

  const exponent = LAMBDA_EXPONENTS[index]
  const strength = index === 0 ? 'almost no' : fit.trainMiss > 60 ? 'a very strong' : index > bestIndex ? 'a strong' : 'a light'

  return (
    <InteractivePanel
      title="Turn up the penalty"
      description={`A degree-${REG_DEGREE} curve on the 15 training days. λ sets how much big weights cost.`}
    >
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Penalty type" className="flex rounded-lg border p-0.5">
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

        <Legend
          items={[
            { label: 'Training day', color: 'var(--ml-class-0)', shape: 'circle' },
            { label: 'Regularized curve', color: 'var(--ml-regression-line)', shape: 'line' },
            { label: 'Hidden true pattern', color: 'var(--ml-axis)', shape: 'dashed' },
          ]}
        />
        <div ref={ref} className="min-w-0 overflow-hidden">
          <svg width={width} height={FIT_HEIGHT} role="img" aria-label={`Degree ${REG_DEGREE} curve with ${PENALTY_LABEL[penalty]} penalty`}>
            <defs>
              <clipPath id={clipId}>
                <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={FIT_HEIGHT - MARGIN.top - MARGIN.bottom} />
              </clipPath>
            </defs>
            <Axes x={x} y={y} xLabel="Temperature (°C)" yLabel="Cups sold" yTicks={[0, 100, 200, 300, 400]} />
            <g clipPath={`url(#${clipId})`}>
              <path d={curve(trueSales)} fill="none" stroke="var(--ml-axis)" strokeWidth={1.5} strokeDasharray="5 4" />
              <path d={curve(fit.predict)} fill="none" stroke="var(--ml-regression-line)" strokeWidth={2.5} />
              {SMALL_TRAIN_DAYS.map((day, i) => (
                <circle key={i} cx={x(day.temp)} cy={y(day.sales)} r={4.5} fill="var(--ml-class-0)" stroke="var(--card)" strokeWidth={1} />
              ))}
            </g>
          </svg>
        </div>

        <div className="space-y-2">
          <LabeledSlider
            label={
              <>
                Penalty strength λ: <Num>{formatLambda(exponent)}</Num>
              </>
            }
            min={0}
            max={LAMBDA_EXPONENTS.length - 1}
            value={index}
            onChange={(value) => {
              setIndex(value)
              update(penalty, value)
            }}
            valueText={(v) => `lambda ${formatLambda(LAMBDA_EXPONENTS[v]).replace('^', ' to the power ')}`}
          />
          <div className="text-muted-foreground flex justify-between text-xs">
            <span>tiny (free to wiggle)</span>
            <span>huge (flat line)</span>
          </div>
        </div>

        <div className="min-w-0 space-y-1 overflow-hidden">
          <p className="text-sm font-medium">The 12 weights (one per power of temperature)</p>
          <p className="text-muted-foreground text-xs">
            Bar height uses a squashed scale so that tiny and huge weights both show. An empty slot means the weight is exactly 0.
          </p>
          <svg width={width} height={BAR_HEIGHT} role="img" aria-label="Bar chart of the 12 weights">
            <line x1={MARGIN.left} x2={width - MARGIN.right} y1={by(0)} y2={by(0)} stroke="var(--ml-axis)" />
            {[-1000, -10, 10, 1000].map((tick) => (
              <g key={tick}>
                <line x1={MARGIN.left} x2={width - MARGIN.right} y1={by(tick)} y2={by(tick)} stroke="var(--ml-grid)" />
                <text x={MARGIN.left - 6} y={by(tick) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">
                  {tick > 0 ? `+${tick}` : tick}
                </text>
              </g>
            ))}
            {fit.weights.map((w, j) => (
              <g key={j}>
                {w !== 0 ? (
                  <rect
                    x={bx(j)}
                    width={bx.bandwidth()}
                    y={Math.min(by(w), by(0))}
                    height={Math.max(1, Math.abs(by(w) - by(0)))}
                    fill={w > 0 ? 'var(--ml-class-0)' : 'var(--ml-class-1)'}
                    rx={2}
                  />
                ) : (
                  <rect x={bx(j)} width={bx.bandwidth()} y={by(0) - 3} height={6} fill="none" stroke="var(--ml-axis)" strokeDasharray="2 2" />
                )}
                <text x={(bx(j) ?? 0) + bx.bandwidth() / 2} y={BAR_HEIGHT - 10} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                  x{SUPERSCRIPTS[j]}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="min-w-0 space-y-2 overflow-hidden">
          <Legend
            items={[
              { label: 'Training error', color: 'var(--ml-class-0)', shape: 'line' },
              { label: 'Test error (future days)', color: 'var(--ml-class-1)', shape: 'dashed' },
            ]}
          />
          <svg width={width} height={ERR_HEIGHT} role="img" aria-label="Training and test error for every penalty strength">
            <Axes
              x={ex}
              y={ey}
              xLabel="Penalty strength λ (each step = ×10)"
              yLabel="Typical miss (cups)"
              xTicks={[-6, -4, -2, 0, 2]}
              xFormat={(v) => (v === 0 ? '1' : v > 0 ? `${10 ** v}` : `10⁻${String(-v).replace('2', '²').replace('4', '⁴').replace('6', '⁶')}`)}
              yTicks={[0, 40, 80, 120]}
            />
            <path d={errPath('trainMiss')} fill="none" stroke="var(--ml-class-0)" strokeWidth={2.5} />
            <path d={errPath('testMiss')} fill="none" stroke="var(--ml-class-1)" strokeWidth={2.5} strokeDasharray="6 3" />
            <line x1={ex(exponent)} x2={ex(exponent)} y1={ey(0)} y2={ey(ERR_MAX)} stroke="var(--ml-axis)" strokeDasharray="2 3" />
            <circle cx={ex(exponent)} cy={ey(Math.min(ERR_MAX, fit.trainMiss))} r={5} fill="var(--ml-class-0)" />
            <circle cx={ex(exponent)} cy={ey(Math.min(ERR_MAX, fit.testMiss))} r={5} fill="var(--ml-class-1)" />
          </svg>
        </div>

        <Readout>
          With {strength} {PENALTY_LABEL[penalty]} penalty, the curve misses training days by{' '}
          <Num>{fit.trainMiss.toFixed(0)} cups</Num> and future days by <Num>{fit.testMiss.toFixed(0)} cups</Num>. The
          largest weight is <Num>{largest < 1 ? largest.toFixed(2) : largest.toFixed(0)}</Num>
          {penalty === 'l1' ? (
            <>
              , and <Num>{zeros}</Num> of the 12 weights are exactly zero
              {zeros > 0 ? ': those powers of temperature are switched off.' : '.'}
            </>
          ) : (
            <>. L2 shrinks every weight but sets none of them to exactly zero.</>
          )}{' '}
          {index === bestIndex ? 'This is the lowest test error on the slider.' : null}
        </Readout>

        <TryThis
          goals={[
            { label: 'Find a λ where the test error is within 2 cups of its lowest value.', done: goals.best },
            { label: 'Switch to L1 and make at least 6 weights exactly zero.', done: goals.sparse },
            { label: 'Push λ all the way up. What kind of mistake is the flat line?', done: goals.flat },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
