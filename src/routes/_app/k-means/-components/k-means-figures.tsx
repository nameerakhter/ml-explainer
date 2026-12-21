import { useState } from 'react'

import {
  CentroidMark,
  ClusterMark,
  DEFAULT_SCALES,
  PlotFrame,
  swatches,
} from './cluster-plot'
import { Legend, Num, Readout } from './lesson-kit'

import { ExplainerDiagram } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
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

const { x: xScale, y: yScale } = DEFAULT_SCALES

/** Hook figure: the same customers with and without answers. */
export function LabelsVsNoLabels() {
  return (
    <ExplainerDiagram
      title="Same customers, two situations"
      caption="Left: someone told us each customer's type (supervised). Right: we only have the numbers (unsupervised)."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <figure className="space-y-2">
          <figcaption className="text-foreground text-sm font-medium">
            With labels: learn to predict them
          </figcaption>
          <PlotFrame
            label="Customers colored by a known type"
            xLabel="Visits per month"
            yLabel="Spend per order"
          >
            {CUSTOMERS.map((p, i) => (
              <ClusterMark key={i} cx={xScale(p.x)} cy={yScale(p.y)} cluster={CUSTOMER_LABELS[i]} />
            ))}
          </PlotFrame>
        </figure>
        <figure className="space-y-2">
          <figcaption className="text-foreground text-sm font-medium">
            No labels: find the groups yourself
          </figcaption>
          <PlotFrame
            label="The same customers, all gray, no types"
            xLabel="Visits per month"
            yLabel="Spend per order"
          >
            {CUSTOMERS.map((p, i) => (
              <ClusterMark key={i} cx={xScale(p.x)} cy={yScale(p.y)} cluster={-1} />
            ))}
          </PlotFrame>
        </figure>
      </div>
    </ExplainerDiagram>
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
    <ExplainerDiagram
      title="Same data, three starts"
      caption="Each panel runs k-means with 4 centroids until it stops. Lower score is better."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Where a seed started', swatch: swatches.ring('var(--ml-axis)') },
            { label: 'Where it ended', swatch: swatches.centroid },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          {PRESET_RESULTS.map((result) => {
            const isBest = result.inertia <= BEST * 1.02
            return (
              <figure key={result.id} className="space-y-1">
                <PlotFrame
                  label={`${result.label}: final score ${result.inertia.toFixed(0)}`}
                  xLabel="Visits"
                  yLabel="Spend"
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
                    <circle
                      key={`s${i}`}
                      cx={xScale(c.x)}
                      cy={yScale(c.y)}
                      r={9}
                      fill="none"
                      stroke="var(--ml-axis)"
                      strokeWidth={2}
                      strokeDasharray="3 3"
                    />
                  ))}
                  {result.final.map((c, i) => (
                    <CentroidMark key={`f${i}`} cx={xScale(c.x)} cy={yScale(c.y)} cluster={i} animate={false} />
                  ))}
                </PlotFrame>
                <figcaption className="text-sm/snug">
                  <span className="text-foreground font-medium">{result.label}</span>
                  <br />
                  <span className="text-muted-foreground">
                    Score <Num>{result.inertia.toFixed(1)}</Num> after{' '}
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
              <Num>{Math.round(stats.random * 100)}%</Num> of the time. k-means++
              seeds got stuck <Num>{Math.round(stats.plusplus * 100)}%</Num> of the
              time. Keeping the best of 10 k-means++ runs got stuck{' '}
              <Num>{Math.round(stats.best10 * 100)}%</Num> of the time.
            </p>
          ) : (
            <p>
              The middle and right panels stopped with a score about{' '}
              <Num>{(PRESET_RESULTS[1].inertia / BEST).toFixed(1)}×</Num> worse than
              the left one. How often does this happen with random seeds? Press the
              button to find out.
            </p>
          )}
        </Readout>
      </div>
    </ExplainerDiagram>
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
    <ExplainerDiagram
      title="k-means on curved groups"
      caption="Two half-moon shapes. Your eye sees two curved groups. k-means (k = 2) sees two round ones."
    >
      <div className="grid gap-3">
        <Legend
          items={[
            { label: 'Group k-means chose', swatch: swatches.cluster(0) },
            { label: 'Other group', swatch: swatches.cluster(1) },
            { label: 'Centroid', swatch: swatches.centroid },
          ]}
        />
        <div className="mx-auto w-full max-w-sm">
          <PlotFrame label="Half-moon data split by k-means along one straight diagonal border" xLabel="Feature 1" yLabel="Feature 2">
            {KMEANS_MOONS.map((p, i) => (
              <ClusterMark key={i} cx={xScale(p.x)} cy={yScale(p.y)} cluster={MOONS.assignment[i]} />
            ))}
            {MOONS.centroids.map((c, i) => (
              <CentroidMark key={i} cx={xScale(c.x)} cy={yScale(c.y)} cluster={i} animate={false} />
            ))}
          </PlotFrame>
        </div>
        <Readout>
          <p>
            k-means put <Num>{wrong}</Num> of {KMEANS_MOONS.length} points in the
            wrong moon. Its border is always a straight line halfway between two
            centroids, so it cannot follow a curve.
          </p>
        </Readout>
      </div>
    </ExplainerDiagram>
  )
}
