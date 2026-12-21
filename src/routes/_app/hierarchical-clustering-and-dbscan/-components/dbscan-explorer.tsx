import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider, Plot, usePlot } from '@/components/viz'
import { CentroidMark, ClusterPoint, clusterLegend } from '@/lib/ml/cluster-marks'
import { clusterColor } from '@/lib/ml/cluster-style'
import {
  bestKMeans,
  dbscan,
  distance,
  type Vec2,
} from '@/lib/ml/clustering'
import {
  FESTIVAL_CROWDS,
  FESTIVAL_PATHS,
  FESTIVAL_STAGE,
} from '@/lib/ml/datasets/unsupervised'

type DatasetId = 'paths' | 'stage' | 'crowds'

const DATASETS: Record<
  DatasetId,
  { label: string; points: Vec2[]; k: number; description: string }
> = {
  paths: {
    label: 'Two curved walkways',
    points: FESTIVAL_PATHS,
    k: 2,
    description: 'People walking along two curved paths, plus a few stray pings.',
  },
  stage: {
    label: 'Round stage',
    points: FESTIVAL_STAGE,
    k: 2,
    description: 'A crowd in front of a round stage, and a ring of people around it.',
  },
  crowds: {
    label: 'Three crowds',
    points: FESTIVAL_CROWDS,
    k: 3,
    description: 'Three blob-shaped crowds of different sizes.',
  },
}

const KMEANS: Record<DatasetId, ReturnType<typeof bestKMeans>> = {
  paths: bestKMeans(FESTIVAL_PATHS, 2, 11),
  stage: bestKMeans(FESTIVAL_STAGE, 2, 12),
  crowds: bestKMeans(FESTIVAL_CROWDS, 3, 13),
}

/** Ping indices sorted west to east, for keyboard selection. */
const WEST_TO_EAST = Object.fromEntries(
  (Object.keys(DATASETS) as DatasetId[]).map((id) => [
    id,
    DATASETS[id].points
      .map((p, i) => ({ i, x: p.x }))
      .sort((a, b) => a.x - b.x)
      .map(({ i }) => i),
  ]),
) as Record<DatasetId, number[]>

/** Distance from each point to its (minPts − 1)-th nearest other point. */
function coreDistances(points: Vec2[], minPts: number) {
  return points.map((p) => {
    const ds = points.map((q) => distance(p, q)).sort((a, b) => a - b)
    // ds[0] is the point itself (distance 0), so index minPts − 1 is the
    // minPts-th point counting itself.
    return ds[Math.min(minPts - 1, ds.length - 1)]
  })
}

export default function DbscanExplorer() {
  const [datasetId, setDatasetId] = useState<DatasetId>('paths')
  const [eps, setEps] = useState(0.5)
  const [minPts, setMinPts] = useState(5)
  const [selected, setSelected] = useState<number | null>(null)
  const [showCircles, setShowCircles] = useState(false)
  const [compare, setCompare] = useState(false)
  const [goals, setGoals] = useState({ paths: false, stage: false, noise: false })

  const dataset = DATASETS[datasetId]
  const points = dataset.points
  const result = useMemo(() => dbscan(points, eps, minPts), [points, eps, minPts])
  const kDistances = useMemo(
    () => coreDistances(points, minPts).sort((a, b) => a - b),
    [points, minPts],
  )

  const counts = {
    core: result.roles.filter((role) => role === 'core').length,
    border: result.roles.filter((role) => role === 'border').length,
    noise: result.roles.filter((role) => role === 'noise').length,
  }

  const apply = (id: DatasetId, nextEps: number, nextMinPts: number) => {
    const r = dbscan(DATASETS[id].points, nextEps, nextMinPts)
    const noise = r.roles.filter((role) => role === 'noise').length
    setGoals((prev) => ({
      paths: prev.paths || (id === 'paths' && r.clusterCount === 2 && noise <= 15),
      stage: prev.stage || (id === 'stage' && r.clusterCount === 2 && noise <= 15),
      noise: prev.noise || noise > DATASETS[id].points.length / 2,
    }))
  }

  const changeDataset = (id: DatasetId) => {
    setDatasetId(id)
    setSelected(null)
    apply(id, eps, minPts)
  }
  const changeEps = (value: number) => {
    setEps(value)
    apply(datasetId, value, minPts)
  }
  const changeMinPts = (value: number) => {
    setMinPts(value)
    apply(datasetId, eps, value)
  }

  const handlePlotClick = (point: Vec2) => {
    let best = -1
    let bestDistance = 0.4
    points.forEach((p, i) => {
      const d = distance(p, point)
      if (d < bestDistance) {
        bestDistance = d
        best = i
      }
    })
    setSelected(best >= 0 ? best : null)
  }

  const selectedNeighbors =
    selected === null
      ? []
      : points
        .map((p, i) => ({ i, d: distance(p, points[selected]) }))
        .filter(({ d }) => d <= eps)
        .map(({ i }) => i)

  const kmeans = KMEANS[datasetId]

  // Keyboard path: walk through the pings from west to east.
  const order = WEST_TO_EAST[datasetId]
  const stepSelection = (delta: number) => {
    const at = selected === null ? (delta > 0 ? -1 : 0) : order.indexOf(selected)
    setSelected(order[(at + delta + order.length) % order.length])
  }

  return (
    <Playground
      title="DBSCAN on festival GPS pings"
      description="Each dot is one phone's location. Tune the two knobs and watch crowds form."
      onReset={() => {
        setEps(0.5)
        setMinPts(5)
        setSelected(null)
      }}
      legend={
        compare
          ? [
              clusterLegend(0, 'Group chosen by k-means'),
              { label: 'k-means centroid', color: 'var(--viz-class-a)', shape: 'ring' },
            ]
          : [
              clusterLegend(0, 'Core point (filled)'),
              { label: 'Border point (hollow)', color: 'var(--viz-class-a)', shape: 'ring' },
              { label: 'Noise (gray ×)', color: 'var(--viz-axis)', shape: 'cross' },
              { label: 'eps circle', color: 'var(--viz-axis)', shape: 'ring' },
            ]
      }
      readout={
        <Readout>
          {compare ? (
            <p>
              This is k-means with <Value>k = {dataset.k}</Value> on the same pings.
              It must put every ping in a group, strays included, and its
              borders are straight lines between centroids.
              {datasetId === 'crowds'
                ? ' On round blobs like these, it does fine.'
                : ' Look how it slices the shapes in half.'}
            </p>
          ) : (
            <>
              <p>
                {dataset.description} With eps <Value>{eps.toFixed(2)}</Value> and
                minPts <Value>{minPts}</Value>, DBSCAN finds{' '}
                <Value>{result.clusterCount}</Value>{' '}
                {result.clusterCount === 1 ? 'cluster' : 'clusters'}:{' '}
                <Value>{counts.core}</Value> core, <Value>{counts.border}</Value> border
                and <Value>{counts.noise}</Value> noise points (of {points.length}).
              </p>
              <p className="mt-1">
                {selected === null ? (
                  'Click any ping (or use the Previous / Next ping buttons) to see its eps circle.'
                ) : (
                  <>
                    The ping you picked has <Value>{selectedNeighbors.length}</Value>{' '}
                    {selectedNeighbors.length === 1 ? 'ping' : 'pings'} within
                    eps (itself included).{' '}
                    {result.roles[selected] === 'core'
                      ? `That is at least ${minPts}, so it is a core point.`
                      : result.roles[selected] === 'border'
                        ? `That is fewer than ${minPts}, but a core point is within reach, so it is a border point.`
                        : `That is fewer than ${minPts}, and no core point reaches it, so it is noise.`}
                  </>
                )}
              </p>
            </>
          )}
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="eps (reach)"
            value={eps}
            onChange={changeEps}
            min={0.2}
            max={2}
            step={0.05}
            format={(v) => v.toFixed(2)}
            valueText={(v) => `eps ${v.toFixed(2)}, about ${Math.round(v * 10)} meters`}
            description="How far one ping reaches to find neighbors."
          />
          <ParamSlider
            label="minPts (crowd size)"
            value={minPts}
            onChange={changeMinPts}
            min={2}
            max={12}
            step={1}
            valueText={(v) => `minPts ${v}`}
            description="How many pings (itself included) make a crowd."
          />
        </>
      }
      footer={
        <>
          <TryThis done={goals.paths}>
            On &quot;Two curved walkways&quot;, find settings that give exactly 2 clusters with at most 15 noise points.
          </TryThis>
          <TryThis done={goals.stage}>
            On &quot;Round stage&quot;, separate the crowd in the middle from the ring around it: 2 clusters, at most 15 noise points.
          </TryThis>
          <TryThis done={goals.noise}>
            Make eps so small that more than half the pings count as noise.
          </TryThis>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Data:</span>
          {(Object.keys(DATASETS) as DatasetId[]).map((id) => (
            <Button
              key={id}
              size="sm"
              variant={datasetId === id ? 'default' : 'secondary'}
              aria-pressed={datasetId === id}
              onClick={() => changeDataset(id)}
            >
              {DATASETS[id].label}
            </Button>
          ))}
        </div>

        <div className="mx-auto w-full max-w-lg">
          <Plot
            label={`${dataset.label}: ${compare ? `k-means with k = ${dataset.k}` : `DBSCAN found ${result.clusterCount} clusters and ${counts.noise} noise points`}`}
            xLabel="Map position east (×10 m)"
            yLabel="Map position north (×10 m)"
            xDomain={[0, 10]}
            yDomain={[0, 10]}
            aspectRatio={1}
            minHeight={280}
            maxHeight={460}
          >
            <PingCanvas
              points={points}
              result={result}
              eps={eps}
              compare={compare}
              showCircles={showCircles}
              selected={selected}
              kmeans={kmeans}
              onPlotClick={handlePlotClick}
            />
          </Plot>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            aria-pressed={showCircles}
            onClick={() => setShowCircles((value) => !value)}
            disabled={compare}
          >
            {showCircles ? 'Hide' : 'Show'} eps circles on core points
          </Button>
          <Button size="sm" variant="outline" onClick={() => stepSelection(-1)} disabled={compare}>
            Previous ping
          </Button>
          <Button size="sm" variant="outline" onClick={() => stepSelection(1)} disabled={compare}>
            Next ping
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-pressed={compare}
            onClick={() => setCompare((value) => !value)}
          >
            {compare ? 'Back to DBSCAN' : `Compare with k-means (k = ${dataset.k})`}
          </Button>
        </div>

        <KDistancePlot distances={kDistances} eps={eps} minPts={minPts} />
      </div>
    </Playground>
  )
}

type PingCanvasProps = {
  points: Vec2[]
  result: ReturnType<typeof dbscan>
  eps: number
  compare: boolean
  showCircles: boolean
  selected: number | null
  kmeans: ReturnType<typeof bestKMeans>
  onPlotClick: (point: Vec2) => void
}

/** Everything drawn inside the map. Lives inside `<Plot>` to read its scales. */
function PingCanvas({
  points,
  result,
  eps,
  compare,
  showCircles,
  selected,
  kmeans,
  onPlotClick,
}: PingCanvasProps) {
  const { x, y, margin, innerWidth, innerHeight, toData } = usePlot()
  const epsPx = eps * (x(1) - x(0))

  return (
    <>
      <rect
        x={margin.left}
        y={margin.top}
        width={innerWidth}
        height={innerHeight}
        fill="transparent"
        className="cursor-crosshair"
        onClick={(event) => onPlotClick(toData(event.clientX, event.clientY))}
      />
      <g pointerEvents="none">
        {!compare && showCircles
          ? points.map((p, i) =>
              result.roles[i] === 'core' ? (
                <circle
                  key={`r${i}`}
                  cx={x(p.x)}
                  cy={y(p.y)}
                  r={epsPx}
                  fill={clusterColor(result.labels[i])}
                  fillOpacity={0.05}
                />
              ) : null,
            )
          : null}

        {points.map((p, i) => {
          if (compare) {
            return <ClusterPoint key={i} x={p.x} y={p.y} cluster={kmeans.assignment[i]} radius={3.3} />
          }
          const role = result.roles[i]
          if (role === 'noise') return <NoiseMark key={i} cx={x(p.x)} cy={y(p.y)} />
          return (
            <ClusterPoint
              key={i}
              x={p.x}
              y={p.y}
              cluster={result.labels[i]}
              radius={role === 'core' ? 3.5 : 3.3}
              hollow={role === 'border'}
            />
          )
        })}

        {compare
          ? kmeans.centroids.map((c, i) => (
              <CentroidMark key={i} x={c.x} y={c.y} cluster={i} animate={false} />
            ))
          : null}

        {selected !== null && !compare ? (
          <g>
            <circle
              cx={x(points[selected].x)}
              cy={y(points[selected].y)}
              r={epsPx}
              fill="var(--viz-highlight)"
              fillOpacity={0.15}
              stroke="var(--foreground)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
            <circle
              cx={x(points[selected].x)}
              cy={y(points[selected].y)}
              r={6}
              fill="none"
              stroke="var(--foreground)"
              strokeWidth={2}
            />
          </g>
        ) : null}
      </g>
    </>
  )
}

function NoiseMark({ cx, cy }: { cx: number; cy: number }) {
  return (
    <path
      d={`M${cx - 3},${cy - 3}L${cx + 3},${cy + 3}M${cx - 3},${cy + 3}L${cx + 3},${cy - 3}`}
      stroke="var(--viz-axis)"
      strokeWidth={1.6}
      strokeLinecap="round"
    />
  )
}

function KDistancePlot({
  distances,
  eps,
  minPts,
}: {
  distances: number[]
  eps: number
  minPts: number
}) {
  const yMax = Math.max(2, d3.max(distances) ?? 2)
  const coreCount = distances.filter((d) => d <= eps).length

  return (
    <figure className="mx-auto w-full max-w-lg">
      <figcaption className="mb-1 text-xs/snug text-muted-foreground">
        Every ping, sorted by how far it must reach to touch {minPts} pings
        (itself included). Pings under the dashed eps line are core points (
        {coreCount}). A good eps sits near the bend.
      </figcaption>
      <Plot
        label={`Sorted distance to the ${minPts}th nearest ping. ${coreCount} pings are within eps ${eps.toFixed(2)}.`}
        xLabel="pings, sorted from most crowded to most alone"
        xDomain={[0, Math.max(distances.length - 1, 1)]}
        yDomain={[0, yMax]}
        aspectRatio={3}
        minHeight={150}
        maxHeight={200}
        xTicks={0}
        xTickFormat={() => ''}
        yTicks={4}
      >
        {({ x, y, margin, innerWidth }) => (
          <>
            <polyline
              points={distances.map((d, i) => `${x(i)},${y(d)}`).join(' ')}
              fill="none"
              stroke="var(--viz-class-a)"
              strokeWidth={2}
            />
            <line
              x1={margin.left}
              x2={margin.left + innerWidth}
              y1={y(Math.min(eps, yMax))}
              y2={y(Math.min(eps, yMax))}
              stroke="var(--viz-class-b)"
              strokeDasharray="5 4"
              strokeWidth={1.5}
            />
            <text
              x={margin.left + innerWidth - 4}
              y={y(Math.min(eps, yMax)) - 4}
              textAnchor="end"
              className="fill-viz-class-b font-mono text-[10px]"
            >
              eps = {eps.toFixed(2)}
            </text>
          </>
        )}
      </Plot>
    </figure>
  )
}
