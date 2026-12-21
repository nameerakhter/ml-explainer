import * as d3 from 'd3'
import { useMemo } from 'react'

import { usePlot } from '@/components/viz'
import type { LossSurface } from '@/lib/ml/loss-surfaces'
import { excessLoss } from '@/lib/ml/optimizer-race'

type SurfaceBackgroundProps = {
  surface: LossSurface
  /** Loss levels (above the lowest point) for the contour lines. Each level also darkens the map. */
  levels: number[]
}

const COLUMNS = 64

/**
 * A loss surface seen from above, drawn as stacked contour bands (like a hiking map).
 * Bands are shapes, not cells, so there are no seams. Draw it first, under the paths.
 */
export default function SurfaceBackground({ surface, levels }: SurfaceBackgroundProps) {
  const { x, y, margin, innerWidth, innerHeight, clipPath } = usePlot()
  const rows = Math.max(8, Math.round((COLUMNS * innerHeight) / innerWidth))

  const paths = useMemo(() => {
    const cellWidth = innerWidth / COLUMNS
    const cellHeight = innerHeight / rows
    const values: number[] = new Array(COLUMNS * rows)
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const dataX = x.invert(margin.left + (column + 0.5) * cellWidth)
        const dataY = y.invert(margin.top + (row + 0.5) * cellHeight)
        values[row * COLUMNS + column] = excessLoss(surface, surface.loss(dataX, dataY), 0)
      }
    }
    const toPixels = d3.geoPath(
      d3.geoTransform({
        point(cx, cy) {
          // Contour points sit on cell corners; shift by half a cell to line up with cell centres.
          this.stream.point(margin.left + (cx + 0.5) * cellWidth, margin.top + (cy + 0.5) * cellHeight)
        },
      }),
    )
    return d3
      .contours()
      .size([COLUMNS, rows])
      .thresholds(levels)(values)
      .map((shape) => toPixels(shape) ?? '')
  }, [surface, levels, x, y, margin.left, margin.top, innerWidth, innerHeight, rows])

  return (
    <g clipPath={clipPath} aria-hidden="true">
      {paths.map((d, index) => (
        <path key={levels[index]} d={d} fill="var(--viz-axis)" fillOpacity={0.09} stroke="var(--foreground)" strokeOpacity={0.45} strokeWidth={1} />
      ))}
    </g>
  )
}
