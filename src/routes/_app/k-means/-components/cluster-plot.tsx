/**
 * Small drawing helpers shared by the Track 4 widgets: a square 0–10 scatter
 * frame, cluster colors + shapes (color is never the only signal), and
 * centroid marks. Interim until `src/components/viz/*` lands on main.
 */
import * as d3 from 'd3'
import { useRef } from 'react'

import type { Vec2 } from '@/lib/ml/clustering'
import { cn, type WithBasicProps } from '@/lib/utils'

export const PLOT_SIZE = 400
export const PLOT_MARGIN = { top: 12, right: 12, bottom: 40, left: 44 }

export type Scales = {
  x: d3.ScaleLinear<number, number>
  y: d3.ScaleLinear<number, number>
}

export function makeScales(
  xDomain: [number, number] = [0, 10],
  yDomain: [number, number] = [0, 10],
  width = PLOT_SIZE,
  height = PLOT_SIZE,
): Scales {
  return {
    x: d3
      .scaleLinear()
      .domain(xDomain)
      .range([PLOT_MARGIN.left, width - PLOT_MARGIN.right]),
    y: d3
      .scaleLinear()
      .domain(yDomain)
      .range([height - PLOT_MARGIN.bottom, PLOT_MARGIN.top]),
  }
}

export const DEFAULT_SCALES = makeScales()

/** Cluster colors from theme tokens. Index with `clusterColor(i)`. */
const CLUSTER_COLORS = [
  'var(--ml-class-0)',
  'var(--ml-class-1)',
  'var(--ml-decision-boundary)',
  'var(--ml-support-vector)',
  'var(--ml-loss)',
  'var(--ml-sigmoid)',
]

const CLUSTER_SYMBOLS = [
  d3.symbolCircle,
  d3.symbolSquare,
  d3.symbolTriangle,
  d3.symbolDiamond,
  d3.symbolCross,
  d3.symbolStar,
]

export const CLUSTER_NAMES = ['blue', 'red', 'green', 'orange', 'pink', 'teal']

export const UNASSIGNED_COLOR = 'var(--ml-axis)'

export function clusterColor(cluster: number) {
  if (cluster < 0) return UNASSIGNED_COLOR
  return CLUSTER_COLORS[cluster % CLUSTER_COLORS.length]
}

export function clusterSymbolPath(cluster: number, area: number) {
  const type =
    cluster < 0 ? d3.symbolCircle : CLUSTER_SYMBOLS[cluster % CLUSTER_SYMBOLS.length]
  return d3.symbol(type, area)() ?? ''
}

type ClusterMarkProps = {
  cx: number
  cy: number
  /** -1 = no cluster / unassigned. */
  cluster: number
  area?: number
  opacity?: number
  hollow?: boolean
}

/** One data point, drawn with its cluster's color and shape. */
export function ClusterMark({
  cx,
  cy,
  cluster,
  area = 46,
  opacity = 0.9,
  hollow = false,
}: ClusterMarkProps) {
  const color = clusterColor(cluster)
  return (
    <path
      d={clusterSymbolPath(cluster, area)}
      transform={`translate(${cx},${cy})`}
      fill={hollow ? 'none' : color}
      stroke={hollow ? color : 'var(--card)'}
      strokeWidth={hollow ? 1.5 : 0.75}
      opacity={opacity}
      className="transition-[fill] duration-200 motion-reduce:transition-none"
    />
  )
}

type CentroidMarkProps = {
  cx: number
  cy: number
  cluster: number
  ghost?: boolean
  animate?: boolean
}

/** A centroid: a large ringed cross in the cluster color. */
export function CentroidMark({
  cx,
  cy,
  cluster,
  ghost = false,
  animate = true,
}: CentroidMarkProps) {
  const color = clusterColor(cluster)
  return (
    <g
      style={{ transform: `translate(${cx}px, ${cy}px)` }}
      className={cn(
        animate &&
          'transition-transform duration-300 ease-out motion-reduce:transition-none',
      )}
      opacity={ghost ? 0.45 : 1}
      pointerEvents="none"
    >
      <circle
        r={11}
        fill="var(--card)"
        stroke={color}
        strokeWidth={3}
        strokeDasharray={ghost ? '3 3' : undefined}
      />
      <path
        d="M-5,-5L5,5M-5,5L5,-5"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  )
}

/** Legend swatches (drawn in a 16×16 box centered on 0,0). */
export const swatches = {
  cluster: (cluster: number) => (
    <path d={clusterSymbolPath(cluster, 40)} fill={clusterColor(cluster)} />
  ),
  unassigned: <circle r={3.5} fill={UNASSIGNED_COLOR} />,
  centroid: (
    <g>
      <circle r={6} fill="var(--card)" stroke="var(--ml-class-0)" strokeWidth={2} />
      <path d="M-3,-3L3,3M-3,3L3,-3" stroke="var(--ml-class-0)" strokeWidth={2} />
    </g>
  ),
  line: (color: string, dashed = false) => (
    <line
      x1={-7}
      x2={7}
      stroke={color}
      strokeWidth={2}
      strokeDasharray={dashed ? '3 2' : undefined}
    />
  ),
  ring: (color: string) => (
    <circle r={6} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="2 2" />
  ),
}

type PlotFrameProps = WithBasicProps<
  React.PropsWithChildren<{
    label: string
    xLabel: string
    yLabel: string
    scales?: Scales
    width?: number
    height?: number
    /** Called with data coordinates when the reader clicks inside the plot. */
    onPlotClick?: (point: Vec2) => void
    ticks?: number
  }>
>

/** Square scatter frame: grid, axes, labels. Children draw inside. */
export function PlotFrame({
  label,
  xLabel,
  yLabel,
  scales = DEFAULT_SCALES,
  width = PLOT_SIZE,
  height = PLOT_SIZE,
  onPlotClick,
  ticks = 5,
  children,
  className,
  style,
}: PlotFrameProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { x, y } = scales
  const [x0, x1] = x.range()
  const [y0, y1] = y.range()

  const handleClick = (event: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix || !onPlotClick) return
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    )
    if (local.x < x0 || local.x > x1 || local.y > y0 || local.y < y1) return
    onPlotClick({ x: x.invert(local.x), y: y.invert(local.y) })
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className={cn(
        'h-auto w-full touch-manipulation select-none',
        onPlotClick && 'cursor-crosshair',
        className,
      )}
      style={style}
      role="img"
      aria-label={label}
      onClick={onPlotClick ? handleClick : undefined}
    >
      <rect
        x={x0}
        y={y1}
        width={x1 - x0}
        height={y0 - y1}
        fill="var(--muted)"
        opacity={0.35}
        rx={6}
      />
      {x.ticks(ticks).map((tick) => (
        <g key={`x${tick}`}>
          <line x1={x(tick)} x2={x(tick)} y1={y0} y2={y1} stroke="var(--ml-grid)" />
          <text
            x={x(tick)}
            y={y0 + 16}
            textAnchor="middle"
            className="fill-muted-foreground font-mono text-[11px]"
          >
            {tick}
          </text>
        </g>
      ))}
      {y.ticks(ticks).map((tick) => (
        <g key={`y${tick}`}>
          <line x1={x0} x2={x1} y1={y(tick)} y2={y(tick)} stroke="var(--ml-grid)" />
          <text
            x={x0 - 8}
            y={y(tick)}
            dy="0.32em"
            textAnchor="end"
            className="fill-muted-foreground font-mono text-[11px]"
          >
            {tick}
          </text>
        </g>
      ))}
      <text
        x={(x0 + x1) / 2}
        y={height - 6}
        textAnchor="middle"
        className="fill-muted-foreground text-[12px]"
      >
        {xLabel}
      </text>
      <text
        transform={`translate(12, ${(y0 + y1) / 2}) rotate(-90)`}
        textAnchor="middle"
        className="fill-muted-foreground text-[12px]"
      >
        {yLabel}
      </text>
      {children}
    </svg>
  )
}
