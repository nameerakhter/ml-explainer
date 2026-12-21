import * as d3 from 'd3'

import { usePlot } from './plot'

export type MarkerShape = 'circle' | 'square' | 'triangle' | 'diamond' | 'cross'

const SYMBOLS: Record<MarkerShape, d3.SymbolType> = {
  circle: d3.symbolCircle,
  square: d3.symbolSquare,
  triangle: d3.symbolTriangle,
  diamond: d3.symbolDiamond,
  cross: d3.symbolCross,
}

type DataPointProps = {
  x: number
  y: number
  /** CSS color. Use a viz token, e.g. `var(--viz-class-a)`. */
  color?: string
  /**
   * Marker shape. Give each class its own shape so color is never the only signal
   * (class A = circle, class B = triangle, class C = square).
   */
  shape?: MarkerShape
  /** Radius in pixels (the marker area matches a circle of this radius). */
  radius?: number
  /** Draw a highlight ring, e.g. for support vectors or the selected point. */
  ring?: boolean
  hollow?: boolean
  opacity?: number
  /** Tooltip text shown on hover. */
  title?: string
}

/** One static marker inside a `Plot`, in data units. */
export function DataPoint({
  x: dataX,
  y: dataY,
  color = 'var(--viz-data)',
  shape = 'circle',
  radius = 6,
  ring = false,
  hollow = false,
  opacity = 1,
  title,
}: DataPointProps) {
  const { x, y } = usePlot()
  const px = x(dataX)
  const py = y(dataY)

  return (
    <g transform={`translate(${px}, ${py})`} opacity={opacity}>
      {title ? <title>{title}</title> : null}
      {ring ? (
        <circle
          r={radius + 5}
          fill="none"
          stroke="var(--viz-highlight)"
          strokeWidth={2.5}
        />
      ) : null}
      <path
        d={markerPath(shape, radius)}
        fill={hollow ? 'var(--background)' : color}
        stroke={hollow ? color : 'var(--background)'}
        strokeWidth={hollow ? 2 : 1.5}
      />
    </g>
  )
}

/** SVG path for a marker centered on (0, 0). */
export function markerPath(shape: MarkerShape, radius: number) {
  return d3.symbol(SYMBOLS[shape], Math.PI * radius * radius)() ?? ''
}
