import { VIZ } from './colors'

type Scale = {
  (value: number): number
  ticks: (count?: number) => number[]
  range: () => number[]
}

type AxesProps = {
  x: Scale
  y: Scale
  xLabel?: string
  yLabel?: string
  xTicks?: number
  yTicks?: number
  formatX?: (value: number) => string
  formatY?: (value: number) => string
  grid?: boolean
}

/** Grid, axis lines, tick labels and axis titles for a d3-scaled SVG chart. */
export function Axes({
  x,
  y,
  xLabel,
  yLabel,
  xTicks = 6,
  yTicks = 5,
  formatX = String,
  formatY = String,
  grid = true,
}: AxesProps) {
  const [left, right] = x.range()
  const [bottom, top] = y.range()
  return (
    <g aria-hidden className="fill-muted-foreground text-[11px]">
      {grid
        ? y.ticks(yTicks).map((tick) => (
          <line key={`gy${tick}`} x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke={VIZ.grid} />
        ))
        : null}
      {grid
        ? x.ticks(xTicks).map((tick) => (
          <line key={`gx${tick}`} x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} stroke={VIZ.grid} />
        ))
        : null}
      <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={VIZ.axis} />
      <line x1={left} x2={left} y1={top} y2={bottom} stroke={VIZ.axis} />
      {x.ticks(xTicks).map((tick) => (
        <text key={`tx${tick}`} x={x(tick)} y={bottom + 16} textAnchor="middle">
          {formatX(tick)}
        </text>
      ))}
      {y.ticks(yTicks).map((tick) => (
        <text key={`ty${tick}`} x={left - 6} y={y(tick)} dy="0.32em" textAnchor="end">
          {formatY(tick)}
        </text>
      ))}
      {xLabel ? (
        <text x={(left + right) / 2} y={bottom + 34} textAnchor="middle" className="fill-foreground text-xs">
          {xLabel}
        </text>
      ) : null}
      {yLabel ? (
        <text x={left} y={top - 10} textAnchor="start" className="fill-foreground text-xs">
          {yLabel}
        </text>
      ) : null}
    </g>
  )
}
