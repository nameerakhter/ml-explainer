/**
 * Marks for cluster plots, built on the shared viz kit. Use inside `<Plot>`.
 * Color comes from `--viz-*` tokens and every cluster has its own marker shape.
 */
import { clusterColor, clusterShape } from './cluster-style'

import { DataPoint, usePlot, type LegendItem } from '@/components/viz'
import { cn } from '@/lib/utils'

type ClusterPointProps = {
  x: number
  y: number
  /** -1 = no cluster / unassigned / noise. */
  cluster: number
  radius?: number
  opacity?: number
  hollow?: boolean
  title?: string
}

/** One data point with its cluster's color and shape. */
export function ClusterPoint({
  x,
  y,
  cluster,
  radius = 4.5,
  opacity = 0.9,
  hollow = false,
  title,
}: ClusterPointProps) {
  return (
    <DataPoint
      x={x}
      y={y}
      color={clusterColor(cluster)}
      shape={clusterShape(cluster)}
      radius={radius}
      opacity={opacity}
      hollow={hollow}
      title={title}
    />
  )
}

type CentroidMarkProps = {
  x: number
  y: number
  cluster: number
  ghost?: boolean
  animate?: boolean
}

/** A centroid: a large ringed cross in the cluster color. Position is in data units. */
export function CentroidMark({
  x: dataX,
  y: dataY,
  cluster,
  ghost = false,
  animate = true,
}: CentroidMarkProps) {
  const { x, y } = usePlot()
  const color = clusterColor(cluster)
  return (
    <g
      style={{ transform: `translate(${x(dataX)}px, ${y(dataY)}px)` }}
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

/** Legend entry for one cluster: its color and shape. */
export function clusterLegend(cluster: number, label: React.ReactNode): LegendItem {
  return { label, color: clusterColor(cluster), shape: clusterShape(cluster) }
}
