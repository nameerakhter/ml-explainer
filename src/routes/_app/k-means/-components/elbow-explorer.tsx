import { useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider, Plot } from '@/components/viz'
import { CentroidMark, ClusterPoint, clusterLegend } from '@/lib/ml/cluster-marks'
import { elbowCurve } from '@/lib/ml/clustering'
import { CUSTOMERS } from '@/lib/ml/datasets/unsupervised'

const K_MAX = 8
/** Best of 10 k-means++ runs for every k. Computed once. */
const CURVE = elbowCurve(CUSTOMERS, K_MAX, 42)
const TOP = (CURVE[0]?.inertia ?? 1) * 1.05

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

  return (
    <Playground
      title="How many groups? The elbow plot"
      description="For every k from 1 to 8, k-means ran 10 times from k-means++ starts. The best score for each k is plotted."
      legend={[
        clusterLegend(0, 'Customer, colored by group'),
        { label: 'Centroid', color: 'var(--viz-class-a)', shape: 'ring' },
        { label: 'Best score for each k', color: 'var(--viz-error)', shape: 'line' },
      ]}
      readout={
        <Readout>
          <p>
            With <Value>{k}</Value> {k === 1 ? 'group' : 'groups'}, the score is{' '}
            <Value>{result.inertia.toFixed(1)}</Value>.{' '}
            {previous ? (
              <>
                Going from {k - 1} to {k} groups cut it by{' '}
                <Value>{percentDrop(previous.inertia, result.inertia)}%</Value>.{' '}
              </>
            ) : (
              <>One group means one centroid in the middle of everyone. </>
            )}
            {next ? (
              <>
                Going on to {k + 1} groups would cut it by another{' '}
                <Value>{percentDrop(result.inertia, next.inertia)}%</Value>.
              </>
            ) : (
              <>This is the most groups on the plot.</>
            )}
          </p>
        </Readout>

      }
      controls={
        <ParamSlider
          label="Number of groups (k)"
          value={k}
          onChange={changeK}
          min={1}
          max={K_MAX}
          step={1}
          format={(v) => `k = ${v}`}
          valueText={(v) => `${v} ${v === 1 ? 'group' : 'groups'}`}
          description="How many centroids k-means may use."
          className="sm:col-span-2"
        />
      }
      footer={
        <>
          <TryThis done={visited.size === K_MAX}>
            Slide k through every value from 1 to 8 and watch the score fall.
          </TryThis>
          <TryThis done={elbowFound}>
            After trying at least 5 values of k, park the slider at the elbow:
            the last k where adding a group still helps a lot.
          </TryThis>
        </>
      }
    >
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Plot
          label={`Customers split into ${k} groups`}
          xLabel="Visits per month"
          yLabel="Spend per order"
          xDomain={[0, 10]}
          yDomain={[0, 10]}
          aspectRatio={1}
          minHeight={240}
          maxHeight={380}
        >
          {CUSTOMERS.map((p, i) => (
            <ClusterPoint key={i} x={p.x} y={p.y} cluster={result.assignment[i]} />
          ))}
          {result.centroids.map((c, i) => (
            <CentroidMark key={i} x={c.x} y={c.y} cluster={i} animate={false} />
          ))}
        </Plot>

        <Plot
          label={`Elbow plot. Inertia for k = 1 to 8: ${CURVE.map((r) => r.inertia.toFixed(0)).join(', ')}`}
          xLabel="k (number of groups)"
          yLabel="Score (inertia)"
          xDomain={[1, K_MAX]}
          yDomain={[0, TOP]}
          xTicks={K_MAX - 1}
          xTickFormat={(v) => String(v)}
          aspectRatio={1}
          minHeight={240}
          maxHeight={380}
        >
          {({ x, y, margin, innerHeight }) => (
            <>
              <line
                x1={x(k)}
                x2={x(k)}
                y1={margin.top}
                y2={margin.top + innerHeight}
                stroke="var(--viz-axis)"
                strokeDasharray="3 3"
              />
              <polyline
                points={CURVE.map((r, i) => `${x(i + 1)},${y(r.inertia)}`).join(' ')}
                fill="none"
                stroke="var(--viz-error)"
                strokeWidth={2.5}
              />
              {CURVE.map((r, i) => (
                <circle
                  key={i}
                  cx={x(i + 1)}
                  cy={y(r.inertia)}
                  r={i + 1 === k ? 7 : 4}
                  fill={i + 1 === k ? 'var(--card)' : 'var(--viz-error)'}
                  stroke="var(--viz-error)"
                  strokeWidth={i + 1 === k ? 3 : 0}
                />
              ))}
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}
