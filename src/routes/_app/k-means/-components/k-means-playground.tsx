import * as d3 from 'd3'
import { useState } from 'react'

import {
  CentroidMark,
  CLUSTER_NAMES,
  ClusterMark,
  clusterColor,
  DEFAULT_SCALES,
  PlotFrame,
  swatches,
} from './cluster-plot'
import { Legend, Num, Readout, TryThis } from './lesson-kit'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import {
  bestKMeans,
  createRng,
  distance,
  inertia,
  initKMeansState,
  kMeansPlusPlusInit,
  kMeansStep,
  type KMeansState,
  type Vec2,
} from '@/lib/ml/clustering'
import { CUSTOMERS, KMEANS_START_PRESETS } from '@/lib/ml/datasets/unsupervised'

const MAX_CENTROIDS = 6
const BEST_K4 = bestKMeans(CUSTOMERS, 4, 7).inertia
const { x: xScale, y: yScale } = DEFAULT_SCALES
const [X0, X1] = xScale.range()
const [Y0, Y1] = yScale.range()

type PlaygroundState = {
  start: Vec2[]
  run: KMeansState
  /** Inertia after every half-step (assign or update). */
  history: number[]
  /** Centroid positions after every update, starting with the start. */
  trail: Vec2[][]
  found: boolean
  stuck: boolean
  seed: number
  /** One-off message about the last edit (e.g. "the run restarted"). */
  notice: string | null
}

function fromStart(start: Vec2[], prev?: PlaygroundState): PlaygroundState {
  return {
    start,
    run: initKMeansState(start),
    history: [],
    trail: [start],
    found: prev?.found ?? false,
    stuck: prev?.stuck ?? false,
    seed: prev?.seed ?? 1,
    notice: null,
  }
}

const RESTART_NOTE = 'Changing the seeds mid-run restarts k-means from your starting seeds.'

function clamp10(value: number) {
  return Math.min(9.8, Math.max(0.2, value))
}

/** Add a seed. Mid-run, this restarts the run and says so. */
function addSeed(prev: PlaygroundState, point: Vec2): PlaygroundState {
  if (prev.start.length >= MAX_CENTROIDS) {
    return { ...prev, notice: `You already have ${MAX_CENTROIDS} centroids, the most this demo allows.` }
  }
  const midRun = prev.run.assignment !== null
  return {
    ...fromStart([...prev.start, point], prev),
    notice: midRun ? `You added a centroid. ${RESTART_NOTE}` : null,
  }
}

/** Remove seed i (the centroid drawn as number i). */
function removeSeed(prev: PlaygroundState, i: number): PlaygroundState {
  const midRun = prev.run.assignment !== null
  return {
    ...fromStart(prev.start.filter((_, j) => j !== i), prev),
    notice: midRun ? `You removed a centroid. ${RESTART_NOTE}` : 'Centroid removed.',
  }
}

/** Move seed i by (dx, dy). Mid-run, this restarts the run. */
function moveSeed(prev: PlaygroundState, i: number, dx: number, dy: number): PlaygroundState {
  const midRun = prev.run.assignment !== null
  const start = prev.start.map((c, j) =>
    j === i ? { x: clamp10(c.x + dx), y: clamp10(c.y + dy) } : c,
  )
  return { ...fromStart(start, prev), notice: midRun ? RESTART_NOTE : null }
}

function advance(state: PlaygroundState): PlaygroundState {
  const run = kMeansStep(CUSTOMERS, state.run)
  if (run === state.run || !run.assignment) return state
  const score = inertia(CUSTOMERS, run.centroids, run.assignment)
  const isUpdate = run.round > state.run.round
  const k = run.centroids.length
  return {
    ...state,
    notice: null,
    run,
    history: [...state.history, score],
    trail: isUpdate ? [...state.trail, run.centroids] : state.trail,
    found: state.found || (run.converged && k === 4 && score <= BEST_K4 * 1.02),
    stuck: state.stuck || (run.converged && k === 4 && score > BEST_K4 * 1.5),
  }
}

export default function KMeansPlayground() {
  const [state, setState] = useState<PlaygroundState>(() => fromStart([]))
  const { run, start } = state
  const k = run.centroids.length
  const started = run.assignment !== null
  const score = run.assignment
    ? inertia(CUSTOMERS, run.centroids, run.assignment)
    : null

  const handlePlotClick = (point: Vec2) => {
    setState((prev) => {
      // A click on a centroid (where it is drawn now) removes it.
      const hit = prev.run.centroids.findIndex((c) => distance(c, point) < 0.45)
      return hit >= 0 ? removeSeed(prev, hit) : addSeed(prev, point)
    })
  }

  const handleCentroidKey = (i: number, event: React.KeyboardEvent<SVGGElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-0.25, 0],
      ArrowRight: [0.25, 0],
      ArrowUp: [0, 0.25],
      ArrowDown: [0, -0.25],
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      setState((prev) => removeSeed(prev, i))
    } else if (moves[event.key]) {
      event.preventDefault()
      const [dx, dy] = moves[event.key]
      setState((prev) => moveSeed(prev, i, dx, dy))
    }
  }

  const addRandomSeed = () =>
    setState((prev) => {
      const rng = createRng(prev.seed * 104729)
      const point = { x: clamp10(1 + rng() * 8), y: clamp10(1 + rng() * 8) }
      return { ...addSeed(prev, point), seed: prev.seed + 1 }
    })

  const step = () => setState(advance)
  const runToEnd = () =>
    setState((prev) => {
      let next = prev
      for (let i = 0; i < 200 && !next.run.converged; i++) next = advance(next)
      return next
    })
  const resetRun = () => setState((prev) => fromStart(prev.start, prev))
  const clear = () => setState((prev) => fromStart([], prev))
  const loadPreset = (centroids: Vec2[]) =>
    setState((prev) => fromStart(centroids, prev))
  const randomStart = () =>
    setState((prev) => {
      const rng = createRng(prev.seed * 7919)
      const count = prev.start.length > 0 ? prev.start.length : 4
      return {
        ...fromStart(kMeansPlusPlusInit(CUSTOMERS, count, rng), prev),
        seed: prev.seed + 1,
      }
    })

  // Voronoi cells: the "territory" of each centroid.
  const cells =
    k > 0
      ? d3.Delaunay.from(
        run.centroids,
        (c) => xScale(c.x),
        (c) => yScale(c.y),
      ).voronoi([X0, Y1, X1, Y0])
      : null

  const justAssigned = started && run.next === 'update' && !run.converged
  const clusterSizes = run.centroids.map(
    (_, c) => run.assignment?.filter((a) => a === c).length ?? 0,
  )

  return (
    <InteractivePanel
      title="Run k-means by hand"
      description="86 shop customers. Click the plot to drop centroids, then step through the two rules."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Customer (no group yet)', swatch: swatches.unassigned },
            { label: 'Customer in a group (color + shape)', swatch: swatches.cluster(1) },
            { label: 'Centroid (group center)', swatch: swatches.centroid },
            { label: 'Path a centroid moved', swatch: swatches.line('var(--ml-axis)', true) },
          ]}
        />

        <div className="mx-auto w-full max-w-md">
          <PlotFrame
            label={`Scatter plot of 86 customers with ${k} centroids`}
            xLabel="Visits per month (score 0–10)"
            yLabel="Spend per order (score 0–10)"
            onPlotClick={handlePlotClick}
          >
            {cells
              ? run.centroids.map((_, c) => (
                <path
                  key={`cell${c}`}
                  d={cells.renderCell(c)}
                  fill={clusterColor(c)}
                  opacity={started ? 0.1 : 0.05}
                  stroke={clusterColor(c)}
                  strokeOpacity={0.35}
                  strokeDasharray="4 4"
                  pointerEvents="none"
                />
              ))
              : null}

            {justAssigned && run.assignment
              ? CUSTOMERS.map((p, i) => {
                const c = run.centroids[run.assignment?.[i] ?? 0]
                return (
                  <line
                    key={`l${i}`}
                    x1={xScale(p.x)}
                    y1={yScale(p.y)}
                    x2={xScale(c.x)}
                    y2={yScale(c.y)}
                    stroke={clusterColor(run.assignment?.[i] ?? 0)}
                    strokeOpacity={0.3}
                    pointerEvents="none"
                  />
                )
              })
              : null}

            {CUSTOMERS.map((p, i) => (
              <ClusterMark
                key={i}
                cx={xScale(p.x)}
                cy={yScale(p.y)}
                cluster={run.assignment ? run.assignment[i] : -1}
                area={run.assignment ? 46 : 30}
              />
            ))}

            {state.trail.length > 1
              ? run.centroids.map((_, c) => (
                <polyline
                  key={`t${c}`}
                  points={state.trail
                    .map((cs) => `${xScale(cs[c].x)},${yScale(cs[c].y)}`)
                    .join(' ')}
                  fill="none"
                  stroke="var(--ml-axis)"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  pointerEvents="none"
                />
              ))
              : null}

            {run.centroids.map((c, i) => (
              <g
                key={`c${i}`}
                role="button"
                tabIndex={0}
                aria-label={`Centroid ${i + 1} (${CLUSTER_NAMES[i]}) at visits ${c.x.toFixed(1)}, spend ${c.y.toFixed(1)}. Arrow keys move its seed, Delete removes it.`}
                onKeyDown={(event) => handleCentroidKey(i, event)}
                className="cursor-pointer outline-none focus-visible:[&>circle]:stroke-(--foreground)"
              >
                <circle
                  cx={xScale(c.x)}
                  cy={yScale(c.y)}
                  r={16}
                  fill="transparent"
                  stroke="transparent"
                  strokeWidth={2}
                  strokeDasharray="3 2"
                />
                <CentroidMark cx={xScale(c.x)} cy={yScale(c.y)} cluster={i} />
              </g>
            ))}

            {k === 0 ? (
              <text
                x={(X0 + X1) / 2}
                y={(Y0 + Y1) / 2}
                textAnchor="middle"
                className="fill-foreground text-[15px] font-medium"
                pointerEvents="none"
              >
                Click anywhere to drop a centroid
              </text>
            ) : null}
          </PlotFrame>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={step}
            disabled={k === 0 || run.converged}
            className="min-w-44"
          >
            {run.next === 'assign'
              ? 'Step: assign customers'
              : 'Step: move centroids'}
          </Button>
          <Button
            variant="outline"
            onClick={runToEnd}
            disabled={k === 0 || run.converged}
          >
            Run to the end
          </Button>
          <Button variant="outline" onClick={resetRun} disabled={!started}>
            Restart from same seeds
          </Button>
          <Button
            variant="outline"
            onClick={addRandomSeed}
            disabled={start.length >= MAX_CENTROIDS}
          >
            Add centroid
          </Button>
          <Button variant="ghost" onClick={clear} disabled={start.length === 0}>
            Clear
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-xs">Starting seeds:</span>
          {KMEANS_START_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              size="sm"
              variant="secondary"
              onClick={() => loadPreset(preset.centroids)}
            >
              {preset.label}
            </Button>
          ))}
          <Button size="sm" variant="secondary" onClick={randomStart}>
            Random (k-means++)
          </Button>
        </div>

        <Readout>
          {state.notice ? (
            <p className="mb-1 font-medium">{state.notice}</p>
          ) : null}
          <PlaygroundReadout state={state} score={score} sizes={clusterSizes} />
        </Readout>

        {state.history.length > 0 ? (
          <InertiaSparkline history={state.history} best={k === 4 ? BEST_K4 : null} />
        ) : null}

        <TryThis
          goals={[
            {
              id: 'found',
              done: state.found,
              text: (
                <>
                  Find the 4 customer groups: drop 4 centroids, then step until
                  nothing moves. (Best possible score: <Num>{BEST_K4.toFixed(1)}</Num>.)
                </>
              ),
            },
            {
              id: 'stuck',
              done: state.stuck,
              text: (
                <>
                  Get k-means stuck: with 4 centroids, make it stop at a score
                  above <Num>{(BEST_K4 * 1.5).toFixed(0)}</Num>. Hint: start two
                  seeds in the same group.
                </>
              ),
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}

type PlaygroundReadoutProps = {
  state: PlaygroundState
  score: number | null
  sizes: number[]
}

function PlaygroundReadout({ state, score, sizes }: PlaygroundReadoutProps) {
  const { run } = state
  const k = run.centroids.length

  if (k === 0) {
    return (
      <p>
        No centroids yet. Click the plot to drop one (up to {MAX_CENTROIDS}),
        press <strong>Add centroid</strong>, or pick a set of starting seeds
        below.
      </p>
    )
  }

  if (!run.assignment) {
    return (
      <p>
        You placed <Num>{k}</Num> {k === 1 ? 'centroid' : 'centroids'}. Nobody
        belongs to a group yet. Press <strong>Step</strong>: every customer will
        join the centroid closest to them. Click a centroid (or focus it and
        press Delete) to remove it; arrow keys move a focused centroid.
      </p>
    )
  }

  const scoreText = score === null ? '' : score.toFixed(1)
  const groups = sizes
    .map((size, c) => `${CLUSTER_NAMES[c]} ${size}`)
    .join(', ')

  if (run.converged) {
    const verdict =
      k !== 4
        ? `You used ${k} centroids. The data has 4 groups; try 4.`
        : score !== null && score <= BEST_K4 * 1.02
          ? 'That is the best answer for 4 groups.'
          : `That is worse than the best answer (${BEST_K4.toFixed(1)}). k-means got stuck.`
    return (
      <p>
        <strong>Done after {run.round} {run.round === 1 ? 'round' : 'rounds'}.</strong> No customer switched
        group, so no centroid can move any more. Final score (inertia):{' '}
        <Num>{scoreText}</Num>. {verdict}
      </p>
    )
  }

  if (run.next === 'update') {
    return (
      <p>
        <strong>Round {run.round + 1}, rule 1 (assign):</strong> every customer
        joined the nearest centroid
        {run.round > 0 ? (
          <>
            {' '}
            — <Num>{run.lastChanged}</Num> switched group
          </>
        ) : null}
        . Group sizes: {groups}. Score: <Num>{scoreText}</Num>. Next, each
        centroid moves to the middle of its group.
      </p>
    )
  }

  return (
    <p>
      <strong>Round {run.round}, rule 2 (update):</strong> each centroid moved
      to the average position of its customers (total move:{' '}
      <Num>{run.lastShift.toFixed(2)}</Num>). Score dropped to{' '}
      <Num>{scoreText}</Num>. Next, customers pick their nearest centroid again.
    </p>
  )
}

const SPARK_W = 400
const SPARK_H = 84

function InertiaSparkline({
  history,
  best,
}: {
  history: number[]
  best: number | null
}) {
  const max = Math.max(...history, best ?? 0)
  const x = d3
    .scaleLinear()
    .domain([0, Math.max(history.length - 1, 1)])
    .range([40, SPARK_W - 10])
  const y = d3
    .scaleLinear()
    .domain([0, max * 1.05])
    .range([SPARK_H - 18, 8])
  const path =
    d3
      .line<number>()
      .x((_, i) => x(i))
      .y((d) => y(d))(history) ?? ''

  return (
    <figure className="mx-auto w-full max-w-md">
      <figcaption className="text-muted-foreground mb-1 text-xs">
        Score (inertia) after each step — it never goes up
      </figcaption>
      <svg
        viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Inertia after each step: ${history.map((h) => h.toFixed(0)).join(', ')}`}
      >
        <line x1={40} x2={SPARK_W - 10} y1={SPARK_H - 18} y2={SPARK_H - 18} stroke="var(--ml-axis)" />
        {best !== null ? (
          <g>
            <line
              x1={40}
              x2={SPARK_W - 10}
              y1={y(best)}
              y2={y(best)}
              stroke="var(--ml-accent)"
              strokeDasharray="4 3"
            />
            <text
              x={SPARK_W - 12}
              y={y(best) - 4}
              textAnchor="end"
              className="fill-ml-accent text-[10px]"
            >
              best for 4 groups
            </text>
          </g>
        ) : null}
        <path d={path} fill="none" stroke="var(--ml-loss)" strokeWidth={2} />
        {history.map((h, i) => (
          <circle key={i} cx={x(i)} cy={y(h)} r={3} fill="var(--ml-loss)" />
        ))}
        <text x={36} y={y(max)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
          {max.toFixed(0)}
        </text>
        <text x={36} y={SPARK_H - 18} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
          0
        </text>
        <text x={(SPARK_W + 30) / 2} y={SPARK_H - 3} textAnchor="middle" className="fill-muted-foreground text-[10px]">
          step
        </text>
      </svg>
    </figure>
  )
}
