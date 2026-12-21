import * as d3 from 'd3'
import { useMemo, useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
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
import {
  CentroidMark,
  ClusterMark,
  clusterColor,
  DEFAULT_SCALES,
  PlotFrame,
  swatches,
} from '@/routes/_app/k-means/-components/cluster-plot'
import {
  Legend,
  Num,
  Readout,
  TryThis,
} from '@/routes/_app/k-means/-components/lesson-kit'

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

const { x: xScale, y: yScale } = DEFAULT_SCALES
const PX_PER_UNIT = xScale(1) - xScale(0)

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
    <InteractivePanel
      title="DBSCAN on festival GPS pings"
      description="Each dot is one phone's location. Tune the two knobs and watch crowds form."
    >
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-xs">Data:</span>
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

        <Legend
          items={
            compare
              ? [
                { label: 'Group chosen by k-means', swatch: swatches.cluster(0) },
                { label: 'k-means centroid', swatch: swatches.centroid },
              ]
              : [
                { label: 'Core point (filled)', swatch: swatches.cluster(0) },
                {
                  label: 'Border point (hollow)',
                  swatch: <path d={d3.symbol(d3.symbolCircle, 40)() ?? ''} fill="none" stroke={clusterColor(0)} strokeWidth={1.5} />,
                },
                { label: 'Noise (gray ×)', swatch: <NoiseMark cx={0} cy={0} /> },
                { label: 'eps circle', swatch: swatches.ring('var(--ml-axis)') },
              ]
          }
        />

        <div className="mx-auto w-full max-w-md">
          <PlotFrame
            label={`${dataset.label}: ${compare ? `k-means with k = ${dataset.k}` : `DBSCAN found ${result.clusterCount} clusters and ${counts.noise} noise points`}`}
            xLabel="Map position east (×10 m)"
            yLabel="Map position north (×10 m)"
            onPlotClick={handlePlotClick}
          >
            {!compare && showCircles
              ? points.map((p, i) =>
                result.roles[i] === 'core' ? (
                  <circle
                    key={`r${i}`}
                    cx={xScale(p.x)}
                    cy={yScale(p.y)}
                    r={eps * PX_PER_UNIT}
                    fill={clusterColor(result.labels[i])}
                    fillOpacity={0.05}
                    pointerEvents="none"
                  />
                ) : null,
              )
              : null}

            {points.map((p, i) => {
              if (compare) {
                return <ClusterMark key={i} cx={xScale(p.x)} cy={yScale(p.y)} cluster={kmeans.assignment[i]} area={32} />
              }
              const role = result.roles[i]
              if (role === 'noise') return <NoiseMark key={i} cx={xScale(p.x)} cy={yScale(p.y)} />
              return (
                <ClusterMark
                  key={i}
                  cx={xScale(p.x)}
                  cy={yScale(p.y)}
                  cluster={result.labels[i]}
                  area={role === 'core' ? 34 : 30}
                  hollow={role === 'border'}
                />
              )
            })}

            {compare
              ? kmeans.centroids.map((c, i) => (
                <CentroidMark key={i} cx={xScale(c.x)} cy={yScale(c.y)} cluster={i} animate={false} />
              ))
              : null}

            {selected !== null && !compare ? (
              <g pointerEvents="none">
                <circle
                  cx={xScale(points[selected].x)}
                  cy={yScale(points[selected].y)}
                  r={eps * PX_PER_UNIT}
                  fill="var(--ml-margin)"
                  fillOpacity={0.15}
                  stroke="var(--foreground)"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
                <circle
                  cx={xScale(points[selected].x)}
                  cy={yScale(points[selected].y)}
                  r={6}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={2}
                />
              </g>
            ) : null}
          </PlotFrame>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="dbscan-eps">
              eps (reach): <Num>{eps.toFixed(2)}</Num>
            </Label>
            <Slider
              id="dbscan-eps"
              min={0.2}
              max={2}
              step={0.05}
              value={[eps]}
              onValueChange={([value]) => changeEps(value)}
              aria-valuetext={`eps ${eps.toFixed(2)}, about ${Math.round(eps * 10)} meters`}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dbscan-minpts">
              minPts (crowd size): <Num>{minPts}</Num>
            </Label>
            <Slider
              id="dbscan-minpts"
              min={2}
              max={12}
              step={1}
              value={[minPts]}
              onValueChange={([value]) => changeMinPts(value)}
              aria-valuetext={`minPts ${minPts}`}
            />
          </div>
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

        <Readout>
          {compare ? (
            <p>
              This is k-means with <Num>k = {dataset.k}</Num> on the same pings.
              It must put every ping in a group, strays included, and its
              borders are straight lines between centroids.
              {datasetId === 'crowds'
                ? ' On round blobs like these, it does fine.'
                : ' Look how it slices the shapes in half.'}
            </p>
          ) : (
            <>
              <p>
                {dataset.description} With eps <Num>{eps.toFixed(2)}</Num> and
                minPts <Num>{minPts}</Num>, DBSCAN finds{' '}
                <Num>{result.clusterCount}</Num>{' '}
                {result.clusterCount === 1 ? 'cluster' : 'clusters'}:{' '}
                <Num>{counts.core}</Num> core, <Num>{counts.border}</Num> border
                and <Num>{counts.noise}</Num> noise points (of {points.length}).
              </p>
              <p className="mt-1">
                {selected === null ? (
                  'Click any ping (or use the Previous / Next ping buttons) to see its eps circle.'
                ) : (
                  <>
                    The ping you picked has <Num>{selectedNeighbors.length}</Num>{' '}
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

        <KDistancePlot distances={kDistances} eps={eps} minPts={minPts} />

        <TryThis
          goals={[
            {
              id: 'paths',
              done: goals.paths,
              text: 'On "Two curved walkways", find settings that give exactly 2 clusters with at most 15 noise points.',
            },
            {
              id: 'stage',
              done: goals.stage,
              text: 'On "Round stage", separate the crowd in the middle from the ring around it: 2 clusters, at most 15 noise points.',
            },
            {
              id: 'noise',
              done: goals.noise,
              text: 'Make eps so small that more than half the pings count as noise.',
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}

function NoiseMark({ cx, cy }: { cx: number; cy: number }) {
  return (
    <path
      d={`M${cx - 3},${cy - 3}L${cx + 3},${cy + 3}M${cx - 3},${cy + 3}L${cx + 3},${cy - 3}`}
      stroke="var(--ml-axis)"
      strokeWidth={1.6}
      strokeLinecap="round"
    />
  )
}

const KW = 400
const KH = 150
const KM = { top: 10, right: 10, bottom: 30, left: 40 }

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
  const x = d3
    .scaleLinear()
    .domain([0, distances.length - 1])
    .range([KM.left, KW - KM.right])
  const y = d3
    .scaleLinear()
    .domain([0, yMax])
    .range([KH - KM.bottom, KM.top])
  const path =
    d3
      .line<number>()
      .x((_, i) => x(i))
      .y((d) => y(d))(distances) ?? ''
  const coreCount = distances.filter((d) => d <= eps).length

  return (
    <figure className="mx-auto w-full max-w-md">
      <figcaption className="text-muted-foreground mb-1 text-xs/snug">
        Every ping, sorted by how far it must reach to touch {minPts} pings
        (itself included). Pings under the dashed eps line are core points (
        {coreCount}). A good eps sits near the bend.
      </figcaption>
      <svg
        viewBox={`0 0 ${KW} ${KH}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Sorted distance to the ${minPts}th nearest ping. ${coreCount} pings are within eps ${eps.toFixed(2)}.`}
      >
        {y.ticks(4).map((tick) => (
          <g key={tick}>
            <line x1={KM.left} x2={KW - KM.right} y1={y(tick)} y2={y(tick)} stroke="var(--ml-grid)" />
            <text x={KM.left - 6} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
              {tick}
            </text>
          </g>
        ))}
        <path d={path} fill="none" stroke="var(--ml-class-0)" strokeWidth={2} />
        <line
          x1={KM.left}
          x2={KW - KM.right}
          y1={y(Math.min(eps, yMax))}
          y2={y(Math.min(eps, yMax))}
          stroke="var(--ml-class-1)"
          strokeDasharray="5 4"
          strokeWidth={1.5}
        />
        <text x={KW - KM.right - 4} y={y(Math.min(eps, yMax)) - 4} textAnchor="end" className="fill-ml-class-1 font-mono text-[10px]">
          eps = {eps.toFixed(2)}
        </text>
        <text x={(KM.left + KW - KM.right) / 2} y={KH - 6} textAnchor="middle" className="fill-muted-foreground text-[11px]">
          pings, sorted from most crowded to most alone
        </text>
      </svg>
    </figure>
  )
}
