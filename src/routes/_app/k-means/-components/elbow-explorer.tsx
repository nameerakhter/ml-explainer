import * as d3 from 'd3'
import { useState } from 'react'

import {
  CentroidMark,
  ClusterMark,
  DEFAULT_SCALES,
  PlotFrame,
  swatches,
} from './cluster-plot'
import { Legend, Num, Readout, TryThis } from './lesson-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { elbowCurve } from '@/lib/ml/clustering'
import { CUSTOMERS } from '@/lib/ml/datasets/unsupervised'

const K_MAX = 8
/** Best of 10 k-means++ runs for every k. Computed once. */
const CURVE = elbowCurve(CUSTOMERS, K_MAX, 42)
const { x: xScale, y: yScale } = DEFAULT_SCALES

const W = 400
const H = 260
const M = { top: 16, right: 16, bottom: 40, left: 52 }
const kScale = d3
  .scaleLinear()
  .domain([1, K_MAX])
  .range([M.left, W - M.right])
const inertiaScale = d3
  .scaleLinear()
  .domain([0, (CURVE[0]?.inertia ?? 1) * 1.05])
  .nice()
  .range([H - M.bottom, M.top])

function percentDrop(from: number, to: number) {
  return Math.round(((from - to) / from) * 100)
}

export default function ElbowExplorer() {
  const [k, setK] = useState(2)
  const [visited, setVisited] = useState<Set<number>>(() => new Set([2]))
  const [elbowFound, setElbowFound] = useState(false)
  const result = CURVE[k - 1]
  const previous = CURVE[k - 2]
  const next = CURVE[k]

  const changeK = (value: number) => {
    const nextVisited = visited.has(value) ? visited : new Set(visited).add(value)
    setK(value)
    setVisited(nextVisited)
    // Latch: the goal stays ticked after the slider moves on.
    if (value === 4 && nextVisited.size >= 5) setElbowFound(true)
  }

  const linePath =
    d3
      .line<number>()
      .x((_, i) => kScale(i + 1))
      .y((d) => inertiaScale(d))(CURVE.map((r) => r.inertia)) ?? ''

  return (
    <InteractivePanel
      title="How many groups? The elbow plot"
      description="For every k from 1 to 8, k-means ran 10 times from k-means++ starts. The best score for each k is plotted."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Customer, colored by group', swatch: swatches.cluster(0) },
            { label: 'Centroid', swatch: swatches.centroid },
            { label: 'Best score for each k', swatch: swatches.line('var(--ml-loss)') },
          ]}
        />

        <div className="grid items-start gap-4 md:grid-cols-2">
          <PlotFrame
            label={`Customers split into ${k} groups`}
            xLabel="Visits per month"
            yLabel="Spend per order"
          >
            {CUSTOMERS.map((p, i) => (
              <ClusterMark
                key={i}
                cx={xScale(p.x)}
                cy={yScale(p.y)}
                cluster={result.assignment[i]}
              />
            ))}
            {result.centroids.map((c, i) => (
              <CentroidMark key={i} cx={xScale(c.x)} cy={yScale(c.y)} cluster={i} animate={false} />
            ))}
          </PlotFrame>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full"
            role="img"
            aria-label={`Elbow plot. Inertia for k = 1 to 8: ${CURVE.map((r) => r.inertia.toFixed(0)).join(', ')}`}
          >
            {inertiaScale.ticks(4).map((tick) => (
              <g key={tick}>
                <line x1={M.left} x2={W - M.right} y1={inertiaScale(tick)} y2={inertiaScale(tick)} stroke="var(--ml-grid)" />
                <text x={M.left - 8} y={inertiaScale(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-[11px]">
                  {tick}
                </text>
              </g>
            ))}
            {CURVE.map((_, i) => (
              <text key={i} x={kScale(i + 1)} y={H - M.bottom + 16} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
                {i + 1}
              </text>
            ))}
            <text x={(M.left + W - M.right) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[12px]">
              k (number of groups)
            </text>
            <text transform={`translate(12, ${(M.top + H - M.bottom) / 2}) rotate(-90)`} textAnchor="middle" className="fill-muted-foreground text-[12px]">
              Score (inertia)
            </text>
            <line x1={kScale(k)} x2={kScale(k)} y1={M.top} y2={H - M.bottom} stroke="var(--ml-axis)" strokeDasharray="3 3" />
            <path d={linePath} fill="none" stroke="var(--ml-loss)" strokeWidth={2.5} />
            {CURVE.map((r, i) => (
              <circle
                key={i}
                cx={kScale(i + 1)}
                cy={inertiaScale(r.inertia)}
                r={i + 1 === k ? 7 : 4}
                fill={i + 1 === k ? 'var(--card)' : 'var(--ml-loss)'}
                stroke="var(--ml-loss)"
                strokeWidth={i + 1 === k ? 3 : 0}
              />
            ))}
          </svg>
        </div>

        <div className="space-y-2">
          <Label htmlFor="elbow-k">
            Number of groups: <Num>k = {k}</Num>
          </Label>
          <Slider
            id="elbow-k"
            min={1}
            max={K_MAX}
            step={1}
            value={[k]}
            onValueChange={([value]) => changeK(value)}
            aria-valuetext={`${k} groups`}
          />
        </div>

        <Readout>
          <p>
            With <Num>{k}</Num> {k === 1 ? 'group' : 'groups'}, the score is{' '}
            <Num>{result.inertia.toFixed(1)}</Num>.{' '}
            {previous ? (
              <>
                Going from {k - 1} to {k} groups cut it by{' '}
                <Num>{percentDrop(previous.inertia, result.inertia)}%</Num>.{' '}
              </>
            ) : (
              <>One group means one centroid in the middle of everyone. </>
            )}
            {next ? (
              <>
                Going on to {k + 1} groups would cut it by another{' '}
                <Num>{percentDrop(result.inertia, next.inertia)}%</Num>.
              </>
            ) : (
              <>This is the most groups on the plot.</>
            )}
          </p>
        </Readout>

        <TryThis
          goals={[
            {
              id: 'all',
              done: visited.size === K_MAX,
              text: 'Slide k through every value from 1 to 8 and watch the score fall.',
            },
            {
              id: 'elbow',
              done: elbowFound,
              text: 'After trying at least 5 values of k, park the slider at the elbow: the last k where adding a group still helps a lot.',
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}
