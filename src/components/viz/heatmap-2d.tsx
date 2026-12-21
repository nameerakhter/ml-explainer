import * as d3 from 'd3'

import { usePlot } from './plot'

export type HeatmapFill = (value: number) => { color: string; opacity: number }

type Heatmap2DProps = {
  /** The value at a data point, e.g. P(class B) or the loss for (w, b). */
  fn: (x: number, y: number) => number
  /** Cells across the plot width. Default 48. Keep it under ~80 for speed. */
  resolution?: number
  /** Maps a value to a fill. Default: `classProbabilityFill`. */
  fill?: HeatmapFill
  /** Draw contour lines at these values (e.g. `[0.5]` for a decision boundary). */
  contours?: number[]
  contourColor?: string
}

/**
 * Colored background for 2D plots: decision regions for classifiers,
 * or a loss surface seen from above. Draw it first, under the points.
 */
export function Heatmap2D({
  fn,
  resolution = 48,
  fill = classProbabilityFill,
  contours,
  contourColor = 'var(--foreground)',
}: Heatmap2DProps) {
  const { x, y, margin, innerWidth, innerHeight, clipPath } = usePlot()
  const columns = Math.max(4, Math.round(resolution))
  const rows = Math.max(4, Math.round((resolution * innerHeight) / innerWidth))
  const cellWidth = innerWidth / columns
  const cellHeight = innerHeight / rows

  const values: number[] = new Array(columns * rows)
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const px = margin.left + (column + 0.5) * cellWidth
      const py = margin.top + (row + 0.5) * cellHeight
      values[row * columns + column] = fn(x.invert(px), y.invert(py))
    }
  }

  const contourPaths = contours?.length
    ? d3
        .contours()
        .size([columns, rows])
        .thresholds(contours)(values)
        .map((multiPolygon) =>
          d3.geoPath(
            d3.geoTransform({
              point(cx, cy) {
                this.stream.point(
                  margin.left + cx * cellWidth,
                  margin.top + cy * cellHeight,
                )
              },
            }),
          )(multiPolygon),
        )
    : []

  return (
    <g clipPath={clipPath} aria-hidden="true">
      {values.map((value, index) => {
        const { color, opacity } = fill(value)
        if (opacity <= 0.005) return null
        const column = index % columns
        const row = Math.floor(index / columns)
        return (
          <rect
            key={index}
            x={margin.left + column * cellWidth}
            y={margin.top + row * cellHeight}
            width={cellWidth + 0.5}
            height={cellHeight + 0.5}
            fill={color}
            opacity={opacity}
          />
        )
      })}
      {contourPaths.map((path, index) =>
        path ? (
          <path
            key={index}
            d={path}
            fill="none"
            stroke={contourColor}
            strokeOpacity={0.55}
            strokeWidth={1.25}
          />
        ) : null,
      )}
    </g>
  )
}

/**
 * Two-class fill for a probability in [0, 1]:
 * class A below 0.5, class B above, stronger color when the model is more sure.
 */
export const classProbabilityFill: HeatmapFill = (p) => {
  const sureness = Math.min(1, Math.abs(p - 0.5) * 2)
  return {
    color: p >= 0.5 ? 'var(--viz-class-b)' : 'var(--viz-class-a)',
    opacity: 0.06 + sureness * 0.3,
  }
}

/** Sequential fill for a surface (e.g. loss): low values pale, high values strong. */
export function surfaceFill(
  [min, max]: [number, number],
  color = 'var(--viz-error)',
): HeatmapFill {
  return (value) => {
    const t = Math.min(1, Math.max(0, (value - min) / (max - min || 1)))
    return { color, opacity: 0.04 + t * 0.5 }
  }
}
