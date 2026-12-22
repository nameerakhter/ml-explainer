import { usePlot } from '@/components/viz'
import type { Point2 } from '@/lib/ml/diffusion'

/** Many small dots inside a `Plot`. Lighter than one `DataPoint` per dot. */
export function Cloud({
  points,
  color = 'var(--viz-data)',
  radius = 2.5,
  opacity = 0.75,
}: {
  points: Point2[]
  color?: string
  radius?: number
  opacity?: number
}) {
  const { x, y, clipPath } = usePlot()
  return (
    <g fill={color} fillOpacity={opacity} clipPath={clipPath} aria-hidden="true">
      {points.map(([px, py], i) => (
        <circle key={i} cx={x(px)} cy={y(py)} r={radius} />
      ))}
    </g>
  )
}
