import { useState } from 'react'

import { Figure, Readout, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { Plot, usePlot } from '@/components/viz'
import { CentroidMark, ClusterPoint, clusterLegend } from '@/lib/ml/cluster-marks'
import {
  bestKMeans,
  createRng,
  inertia,
  kMeansPlusPlusInit,
  randomInit,
  runKMeans,
} from '@/lib/ml/clustering'
import {
  CUSTOMER_LABELS,
  CUSTOMERS,
  KMEANS_MOONS,
  KMEANS_MOONS_LABELS,
  KMEANS_START_PRESETS,
} from '@/lib/ml/datasets/unsupervised'

/** Square 0–10 scatter used by every figure here. */
function ScatterPlot({
  label,
  xLabel,
  yLabel,
  children,
}: React.PropsWithChildren<{ label: string; xLabel: string; yLabel: string }>) {
  return (
    <Plot
      label={label}
      xLabel={xLabel}
      yLabel={yLabel}
      xDomain={[0, 10]}
      yDomain={[0, 10]}
      aspectRatio={1}
      minHeight={200}
      maxHeight={400}
    >
      {children}
    </Plot>
  )
}

/** Dashed ring that marks where a seed started. */
function SeedRing({ x: dataX, y: dataY }: { x: number; y: number }) {
  const { x, y } = usePlot()
  return (
    <circle
      cx={x(dataX)}
      cy={y(dataY)}
      r={9}
      fill="none"
      stroke="var(--viz-axis)"
      strokeWidth={2}
      strokeDasharray="3 3"
    />
  )
}

/** Hook figure: the same customers with and without answers. */
export function LabelsVsNoLabels() {
  return (
    <Figure
      title="Same customers, two situations"
      legend={[
        clusterLegend(0, 'Type A'),
        clusterLegend(1, 'Type B'),
        clusterLegend(2, 'Type C'),
        clusterLegend(3, 'Type D'),
        { label: 'No type known', color: 'var(--viz-axis)', shape: 'circle' },
      ]}
      caption="Left: someone told us each customer's type (supervised). Right: we only have the numbers (unsupervised)."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <figure className="space-y-2">
          <figcaption className="text-foreground text-sm font-medium">
            With labels: learn to predict them
          </figcaption>
          <ScatterPlot
            label="Customers colored by a known type"
            xLabel="Visits per month"
            yLabel="Spend per order"
          >
            {CUSTOMERS.map((p, i) => (
              <ClusterPoint key={i} x={p.x} y={p.y} cluster={CUSTOMER_LABELS[i]} />
            ))}
          </ScatterPlot>
        </figure>
        <figure className="space-y-2">
          <figcaption className="text-foreground text-sm font-medium">
            No labels: find the groups yourself
          </figcaption>
          <ScatterPlot
            label="The same customers, all gray, no types"
            xLabel="Visits per month"
            yLabel="Spend per order"
          >
            {CUSTOMERS.map((p, i) => (
              <ClusterPoint key={i} x={p.x} y={p.y} cluster={-1} />
            ))}
          </ScatterPlot>
        </figure>
      </div>
    </Figure>
  )
}

const PRESET_RESULTS = KMEANS_START_PRESETS.map((preset) => {
  const state = runKMeans(CUSTOMERS, preset.centroids)
  const assignment = state.assignment ?? []
  return {
    ...preset,
    final: state.centroids,
    assignment,
    rounds: state.round,
    inertia: inertia(CUSTOMERS, state.centroids, assignment),
  }
})

const BEST = bestKMeans(CUSTOMERS, 4, 7).inertia
const TRIALS = 200

/** Share of runs that end clearly worse than the best answer (> 5% worse). */
function stuckRate(seed: number, init: 'random' | 'plusplus', restarts: number) {
  const rng = createRng(seed)
  let stuck = 0
  for (let t = 0; t < TRIALS; t++) {
    let bestScore = Infinity
    for (let r = 0; r < restarts; r++) {
      const start =
        init === 'random'
          ? randomInit(CUSTOMERS, 4, rng)
          : kMeansPlusPlusInit(CUSTOMERS, 4, rng)
      const state = runKMeans(CUSTOMERS, start)
      bestScore = Math.min(
        bestScore,
        inertia(CUSTOMERS, state.centroids, state.assignment ?? []),
      )
    }
    if (bestScore > BEST * 1.05) stuck++
  }
  return stuck / TRIALS
}

type RestartStats = { random: number; plusplus: number; best10: number }

/** Three starts, side by side: where the seeds began and where they ended. */
export function StartComparison() {
  const [stats, setStats] = useState<RestartStats | null>(null)

  const runTrials = () =>
    setStats({
      random: stuckRate(101, 'random', 1),
      plusplus: stuckRate(202, 'plusplus', 1),
      best10: stuckRate(303, 'plusplus', 10),
    })

  return (
    <Figure
      title="Same data, three starts"
      legend={[
        { label: 'Where a seed started', color: 'var(--viz-axis)', shape: 'ring' },
        { label: 'Where it ended', color: 'var(--viz-class-a)', shape: 'ring' },
      ]}
      caption="Each panel runs k-means with 4 centroids until it stops. Lower score is better."
    >
      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {PRESET_RESULTS.map((result) => {
            const isBest = result.inertia <= BEST * 1.02
            return (
              <figure key={result.id} className="space-y-1">
                <ScatterPlot
                  label={`${result.label}: final score ${result.inertia.toFixed(0)}`}
                  xLabel="Visits"
                  yLabel="Spend"
                >
                  {CUSTOMERS.map((p, i) => (
                    <ClusterPoint
                      key={i}
                      x={p.x}
                      y={p.y}
                      cluster={result.assignment[i]}
                    />
                  ))}
                  {result.centroids.map((c, i) => (
                    <SeedRing key={`s${i}`} x={c.x} y={c.y} />
                  ))}
                  {result.final.map((c, i) => (
                    <CentroidMark key={`f${i}`} x={c.x} y={c.y} cluster={i} animate={false} />
                  ))}
                </ScatterPlot>
                <figcaption className="text-sm/snug">
                  <span className="text-foreground font-medium">{result.label}</span>
                  <br />
                  <span className="text-muted-foreground">
                    Score <Value>{result.inertia.toFixed(1)}</Value> after{' '}
                    {result.rounds} {result.rounds === 1 ? 'round' : 'rounds'} — {isBest ? 'best possible' : 'stuck'}
                  </span>
                </figcaption>
              </figure>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={runTrials}>
            Run {TRIALS} random starts of each kind
          </Button>
        </div>
        <Readout>
          {stats ? (
            <p>
              Out of {TRIALS} runs with 4 groups: purely random seeds got stuck{' '}
              <Value>{Math.round(stats.random * 100)}%</Value> of the time. k-means++
              seeds got stuck <Value>{Math.round(stats.plusplus * 100)}%</Value> of the
              time. Keeping the best of 10 k-means++ runs got stuck{' '}
              <Value>{Math.round(stats.best10 * 100)}%</Value> of the time.
            </p>
          ) : (
            <p>
              The middle and right panels stopped with a score about{' '}
              <Value>{(PRESET_RESULTS[1].inertia / BEST).toFixed(1)}×</Value> worse than
              the left one. How often does this happen with random seeds? Press the
              button to find out.
            </p>
          )}
        </Readout>
      </div>
    </Figure>
  )
}

const MOONS = bestKMeans(KMEANS_MOONS, 2, 3)
const MOONS_AGREE = (() => {
  const same = MOONS.assignment.filter((a, i) => a === KMEANS_MOONS_LABELS[i]).length
  return Math.max(same, KMEANS_MOONS.length - same)
})()

/** k-means on two half-moons: it cuts them with a straight border. */
export function MoonsFailure() {
  const wrong = KMEANS_MOONS.length - MOONS_AGREE
  return (
    <Figure
      title="k-means on curved groups"
      legend={[
        clusterLegend(0, 'Group k-means chose'),
        clusterLegend(1, 'Other group'),
        { label: 'Centroid', color: 'var(--viz-class-a)', shape: 'ring' },
      ]}
      caption="Two half-moon shapes. Your eye sees two curved groups. k-means (k = 2) sees two round ones."
    >
      <div className="grid gap-3">
        <div className="mx-auto w-full max-w-sm">
          <ScatterPlot label="Half-moon data split by k-means along one straight diagonal border" xLabel="Feature 1" yLabel="Feature 2">
            {KMEANS_MOONS.map((p, i) => (
              <ClusterPoint key={i} x={p.x} y={p.y} cluster={MOONS.assignment[i]} />
            ))}
            {MOONS.centroids.map((c, i) => (
              <CentroidMark key={i} x={c.x} y={c.y} cluster={i} animate={false} />
            ))}
          </ScatterPlot>
        </div>
        <Readout>
          <p>
            k-means put <Value>{wrong}</Value> of {KMEANS_MOONS.length} points in the
            wrong moon. Its border is always a straight line halfway between two
            centroids, so it cannot follow a curve.
          </p>
        </Readout>
      </div>
    </Figure>
  )
}
