import * as d3 from 'd3'
import { useRef, useState } from 'react'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  agglomerative,
  clusterCountAt,
  cutDendrogram,
  dendrogramLeafOrder,
  type Linkage,
  type Merge,
} from '@/lib/ml/clustering'
import { FOOD_STALLS } from '@/lib/ml/datasets/unsupervised'
import {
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

const N = FOOD_STALLS.length
const LINKAGES: { id: Linkage; label: string }[] = [
  { id: 'average', label: 'Average' },
  { id: 'single', label: 'Single' },
  { id: 'complete', label: 'Complete' },
]

type Tree = {
  merges: Merge[]
  order: number[]
  maxHeight: number
}

const TREES: Record<Linkage, Tree> = Object.fromEntries(
  LINKAGES.map(({ id }) => {
    const merges = agglomerative(FOOD_STALLS, id)
    return [
      id,
      {
        merges,
        order: dendrogramLeafOrder(N, merges),
        maxHeight: merges[merges.length - 1]?.height ?? 1,
      },
    ]
  }),
) as Record<Linkage, Tree>

const W = 400
const H = 320
const M = { top: 14, right: 12, bottom: 74, left: 40 }

const { x: mapX, y: mapY } = DEFAULT_SCALES

/**
 * Cluster label per point, renumbered so colors follow the leaf order.
 * Stalls that are still alone get -1 (drawn gray), so colors only mark
 * real groups.
 */
function stableLabels(tree: Tree, height: number) {
  const raw = cutDendrogram(N, tree.merges, height)
  const sizes = new Map<number, number>()
  raw.forEach((label) => sizes.set(label, (sizes.get(label) ?? 0) + 1))
  const remap = new Map<number, number>()
  tree.order.forEach((leaf) => {
    const label = raw[leaf]
    if ((sizes.get(label) ?? 0) > 1 && !remap.has(label)) {
      remap.set(label, remap.size)
    }
  })
  return { raw, colors: raw.map((label) => remap.get(label) ?? -1) }
}

export default function DendrogramExplorer() {
  const [linkage, setLinkage] = useState<Linkage>('average')
  const [height, setHeight] = useState(0)
  const [seen, setSeen] = useState({ five: false, two: false, single: false })
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)

  const tree = TREES[linkage]
  const yMax = tree.maxHeight * 1.08
  const yScale = d3
    .scaleLinear()
    .domain([0, yMax])
    .range([H - M.bottom, M.top])
  const xScale = d3
    .scalePoint<number>()
    .domain(tree.order)
    .range([M.left + 8, W - M.right - 8])

  const { raw, colors: labels } = stableLabels(tree, height)
  const colorCount = Math.max(-1, ...labels) + 1
  const count = clusterCountAt(N, tree.merges, height)
  const nextMerge = tree.merges.find((merge) => merge.height > height)

  const update = (nextHeight: number, nextLinkage = linkage) => {
    const clamped = Math.max(0, Math.min(nextHeight, TREES[nextLinkage].maxHeight * 1.08))
    const nextCount = clusterCountAt(N, TREES[nextLinkage].merges, clamped)
    setHeight(clamped)
    setSeen((prev) => ({
      five: prev.five || nextCount === 5,
      two: prev.two || nextCount === 2,
      single: prev.single || (nextLinkage === 'single' && nextCount === 5),
    }))
  }

  const changeLinkage = (id: Linkage) => {
    setLinkage(id)
    update(height, id)
  }

  // Node positions: leaves on the axis, each merge above its children.
  const nodeX: number[] = []
  const nodeY: number[] = []
  tree.order.forEach((leaf) => {
    nodeX[leaf] = xScale(leaf) ?? 0
    nodeY[leaf] = yScale(0)
  })
  tree.merges.forEach((merge, i) => {
    nodeX[N + i] = (nodeX[merge.a] + nodeX[merge.b]) / 2
    nodeY[N + i] = yScale(merge.height)
  })

  const heightFromEvent = (event: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix) return null
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    )
    return yScale.invert(local.y)
  }

  // Groups in leaf order (left to right on the tree), singletons included.
  const groupIds = [...new Set(tree.order.map((leaf) => raw[leaf]))]
  const groups = groupIds.map((id) =>
    tree.order.filter((leaf) => raw[leaf] === id).map((leaf) => FOOD_STALLS[leaf].name),
  )

  return (
    <InteractivePanel
      title="Build the family tree of food stalls"
      description="14 food stalls on a festival map. Drag the cut line on the tree (or use the slider) and watch the groups on the map."
    >
      <div className="grid gap-4">
        <Legend
          items={[
            { label: 'Food stall, colored by group', swatch: swatches.cluster(0) },
            { label: 'Stall on its own', swatch: swatches.unassigned },
            { label: 'Merge (two groups join)', swatch: swatches.line('var(--ml-axis)') },
            { label: 'Cut line', swatch: swatches.line('var(--ml-class-1)', true) },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-xs">Linkage:</span>
          {LINKAGES.map((option) => (
            <Button
              key={option.id}
              size="sm"
              variant={linkage === option.id ? 'default' : 'secondary'}
              aria-pressed={linkage === option.id}
              onClick={() => changeLinkage(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>

        <div className="grid items-start gap-4 md:grid-cols-2">
          <PlotFrame
            label={`Festival map with ${count} groups of food stalls`}
            xLabel="Map position east (×10 m)"
            yLabel="Map position north (×10 m)"
          >
            {Array.from({ length: colorCount }, (_, c) => {
              const members = FOOD_STALLS.filter((_, i) => labels[i] === c)
              const pts = members.map((p) => [mapX(p.x), mapY(p.y)] as [number, number])
              const hull = pts.length >= 3 ? d3.polygonHull(pts) : null
              if (hull) {
                return (
                  <path
                    key={`h${c}`}
                    d={`M${hull.join('L')}Z`}
                    fill={clusterColor(c)}
                    fillOpacity={0.12}
                    stroke={clusterColor(c)}
                    strokeOpacity={0.6}
                    strokeWidth={14}
                    strokeLinejoin="round"
                  />
                )
              }
              if (pts.length === 2) {
                return (
                  <line
                    key={`h${c}`}
                    x1={pts[0][0]}
                    y1={pts[0][1]}
                    x2={pts[1][0]}
                    y2={pts[1][1]}
                    stroke={clusterColor(c)}
                    strokeOpacity={0.3}
                    strokeWidth={14}
                    strokeLinecap="round"
                  />
                )
              }
              return null
            })}
            {FOOD_STALLS.map((stall, i) => (
              <g key={stall.name}>
                <ClusterMark cx={mapX(stall.x)} cy={mapY(stall.y)} cluster={labels[i]} area={70} />
                <text
                  x={mapX(stall.x)}
                  y={mapY(stall.y) - 9}
                  textAnchor="middle"
                  className="fill-foreground text-[10px]"
                >
                  {stall.name}
                </text>
              </g>
            ))}
          </PlotFrame>

          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full cursor-ns-resize touch-none select-none"
            role="img"
            aria-label={`Dendrogram with ${linkage} linkage, cut at height ${height.toFixed(2)}`}
            onPointerDown={(event) => {
              const next = heightFromEvent(event)
              if (next === null) return
              dragging.current = true
              event.currentTarget.setPointerCapture(event.pointerId)
              update(next)
            }}
            onPointerMove={(event) => {
              if (!dragging.current) return
              const next = heightFromEvent(event)
              if (next !== null) update(next)
            }}
            onPointerUp={() => {
              dragging.current = false
            }}
            onPointerCancel={() => {
              dragging.current = false
            }}
          >
            {yScale.ticks(5).map((tick) => (
              <g key={tick}>
                <line x1={M.left} x2={W - M.right} y1={yScale(tick)} y2={yScale(tick)} stroke="var(--ml-grid)" />
                <text x={M.left - 6} y={yScale(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
                  {tick}
                </text>
              </g>
            ))}
            <text transform={`translate(10, ${(M.top + H - M.bottom) / 2}) rotate(-90)`} textAnchor="middle" className="fill-muted-foreground text-[11px]">
              Merge distance
            </text>

            {tree.merges.map((merge, i) => {
              const below = merge.height <= height
              const color = below ? clusterColor(labels[firstLeaf(merge, tree.merges)]) : 'var(--ml-axis)'
              const xa = nodeX[merge.a]
              const xb = nodeX[merge.b]
              const ya = nodeY[merge.a]
              const yb = nodeY[merge.b]
              const y = nodeY[N + i]
              return (
                <path
                  key={i}
                  d={`M${xa},${ya}V${y}H${xb}V${yb}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={below ? 2.5 : 1.5}
                />
              )
            })}

            {tree.order.map((leaf) => (
              <g key={leaf} transform={`translate(${nodeX[leaf]}, ${H - M.bottom + 6})`}>
                <path d={d3.symbol(d3.symbolCircle, 28)() ?? ''} fill={clusterColor(labels[leaf])} />
                <text
                  transform="rotate(-60)"
                  x={-6}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-foreground text-[10px]"
                >
                  {FOOD_STALLS[leaf].name}
                </text>
              </g>
            ))}

            <g>
              <line
                x1={M.left}
                x2={W - M.right}
                y1={yScale(height)}
                y2={yScale(height)}
                stroke="var(--ml-class-1)"
                strokeWidth={2.5}
                strokeDasharray="6 4"
              />
              <rect
                x={W - M.right - 92}
                y={yScale(height) - 22}
                width={92}
                height={18}
                rx={9}
                fill="var(--card)"
                stroke="var(--ml-class-1)"
                strokeWidth={1.5}
              />
              <text
                x={W - M.right - 46}
                y={yScale(height) - 13}
                dy="0.32em"
                textAnchor="middle"
                className="fill-ml-class-1 font-mono text-[11px] font-semibold"
              >
                {count} {count === 1 ? 'group' : 'groups'}
              </text>
            </g>
          </svg>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="space-y-2">
            <Label htmlFor="cut-height">
              Cut height: <Num>{height.toFixed(2)}</Num>
            </Label>
            <Slider
              id="cut-height"
              min={0}
              max={Math.ceil(yMax * 10) / 10}
              step={0.01}
              value={[height]}
              onValueChange={([value]) => update(value)}
              aria-valuetext={`Cut at ${height.toFixed(2)}, ${count} groups`}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!nextMerge}
              onClick={() => nextMerge && update(nextMerge.height + 0.001)}
            >
              Next merge
            </Button>
            <Button variant="ghost" size="sm" onClick={() => update(0)}>
              Reset
            </Button>
          </div>
        </div>

        <Readout>
          <p>
            Cutting at <Num>{height.toFixed(2)}</Num> gives <Num>{count}</Num>{' '}
            {count === 1 ? 'group' : 'groups'}
            {count <= 6 ? (
              <>
                :{' '}
                {groups.map((names, c) => (
                  <span key={c}>
                    {c > 0 ? '; ' : ''}
                    <strong>{names.length === 1 ? `${names[0]} alone` : names.join(', ')}</strong>
                  </span>
                ))}
                .
              </>
            ) : (
              '.'
            )}{' '}
            {nextMerge ? (
              <>
                Next, at <Num>{nextMerge.height.toFixed(2)}</Num>, the two
                closest groups ({describe(nextMerge, tree.merges)}) join.
              </>
            ) : (
              <>Every stall is now in one group.</>
            )}
          </p>
        </Readout>

        <TryThis
          goals={[
            {
              id: 'five',
              done: seen.five,
              text: 'Cut the tree so there are 5 groups. Which stall is left on its own?',
            },
            {
              id: 'two',
              done: seen.two,
              text: 'Raise the cut until there are only 2 groups. Which food courts join first?',
            },
            {
              id: 'single',
              done: seen.single,
              text: 'Switch to single linkage and find 5 groups again. Are the merge heights higher or lower?',
            },
          ]}
        />
      </div>
    </InteractivePanel>
  )
}

function firstLeaf(merge: Merge, merges: Merge[]): number {
  const n = merges.length + 1
  let id = merge.a
  while (id >= n) id = merges[id - n].a
  return id
}

function leaves(id: number, merges: Merge[]): number[] {
  const n = merges.length + 1
  if (id < n) return [id]
  const merge = merges[id - n]
  return [...leaves(merge.a, merges), ...leaves(merge.b, merges)]
}

function describe(merge: Merge, merges: Merge[]) {
  const name = (id: number) => {
    const ids = leaves(id, merges)
    return ids.length === 1
      ? FOOD_STALLS[ids[0]].name
      : `${FOOD_STALLS[ids[0]].name} + ${ids.length - 1} more`
  }
  return `${name(merge.a)} and ${name(merge.b)}`
}
