import type { ScaleLinear } from 'd3'

type PlotAxesProps = {
  x: ScaleLinear<number, number>
  y: ScaleLinear<number, number>
  xLabel: string
  yLabel: string
  xTicks?: number
  yTicks?: number
  /** Draw light grid lines at each tick. */
  grid?: boolean
}

/** Axes, ticks, grid and axis titles for an SVG plot. Draw it first so data sits on top. */
export function PlotAxes({ x, y, xLabel, yLabel, xTicks = 6, yTicks = 5, grid = true }: PlotAxesProps) {
  const [x0, x1] = x.range()
  const [y0, y1] = y.range()
  const bottom = Math.max(y0, y1)
  const top = Math.min(y0, y1)
  const left = Math.min(x0, x1)
  const right = Math.max(x0, x1)

  return (
    <g className="text-[11px]" aria-hidden>
      {grid
        ? y.ticks(yTicks).map((tick) => (
          <line key={`gy${tick}`} x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="var(--border)" />
        ))
        : null}
      {grid
        ? x.ticks(xTicks).map((tick) => (
          <line key={`gx${tick}`} x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} stroke="var(--border)" />
        ))
        : null}
      <line x1={left} x2={right} y1={bottom} y2={bottom} stroke="var(--ml-axis)" />
      <line x1={left} x2={left} y1={top} y2={bottom} stroke="var(--ml-axis)" />
      {x.ticks(xTicks).map((tick) => (
        <text key={`tx${tick}`} x={x(tick)} y={bottom + 15} textAnchor="middle" className="fill-muted-foreground">
          {tick}
        </text>
      ))}
      {y.ticks(yTicks).map((tick) => (
        <text key={`ty${tick}`} x={left - 6} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground">
          {tick}
        </text>
      ))}
      <text x={(left + right) / 2} y={bottom + 34} textAnchor="middle" className="fill-muted-foreground font-medium">
        {xLabel}
      </text>
      <text
        transform={`translate(${left - 34}, ${(top + bottom) / 2}) rotate(-90)`}
        textAnchor="middle"
        className="fill-muted-foreground font-medium"
      >
        {yLabel}
      </text>
    </g>
  )
}

/** Converts a pointer event on an SVG with a viewBox to viewBox coordinates. */
export function svgPoint(event: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) {
  const svg = event.currentTarget
  const point = svg.createSVGPoint()
  point.x = event.clientX
  point.y = event.clientY
  const matrix = svg.getScreenCTM()
  if (!matrix) return { x: 0, y: 0 }
  const local = point.matrixTransform(matrix.inverse())
  return { x: local.x, y: local.y }
}
