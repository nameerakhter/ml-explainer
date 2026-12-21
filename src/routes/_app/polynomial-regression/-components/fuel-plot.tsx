import { DataPoint, Plot, PlotFunction, type PlotContextValue } from '@/components/viz'
import { FUEL_SPEED_RANGE, FUEL_USE_RANGE } from '@/lib/ml/datasets/fuel'
import type { XYPoint } from '@/lib/ml/polynomial'

type FuelPlotProps = {
  label: string
  points: XYPoint[]
  /** Hollow points, for example new trips the model never saw. */
  hollowPoints?: XYPoint[]
  predict?: (x: number) => number
  /** Draw dashed lines from each point to the curve. */
  showMisses?: boolean
  /** Extra marks, drawn in data units with the plot scales. */
  children?: (plot: PlotContextValue) => React.ReactNode
}

const PAD = (FUEL_USE_RANGE.max - FUEL_USE_RANGE.min) * 2

/** Fuel use vs speed scatter with an optional model curve. */
export function FuelPlot({ label, points, hollowPoints = [], predict, showMisses = false, children }: FuelPlotProps) {
  return (
    <Plot
      label={label}
      xDomain={[FUEL_SPEED_RANGE.min, FUEL_SPEED_RANGE.max]}
      yDomain={[FUEL_USE_RANGE.min, FUEL_USE_RANGE.max]}
      xLabel="Speed (km/h)"
      yLabel="Fuel (L per 100 km)"
    >
      {(plot) => (
        <>
          {predict && showMisses ? (
            <g clipPath={plot.clipPath} aria-hidden="true">
              {points.map((p) => (
                <line
                  key={p.x}
                  x1={plot.x(p.x)}
                  x2={plot.x(p.x)}
                  y1={plot.y(p.y)}
                  y2={plot.y(predict(p.x))}
                  stroke="var(--viz-error)"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
              ))}
            </g>
          ) : null}
          {predict ? (
            <PlotFunction
              // Clamp far-off values so the path stays drawable; the plot clips the overflow.
              fn={(v) => Math.min(FUEL_USE_RANGE.max + PAD, Math.max(FUEL_USE_RANGE.min - PAD, predict(v)))}
              color="var(--viz-model)"
              strokeWidth={3}
              samples={240}
            />
          ) : null}
          {children?.(plot)}
          {points.map((p) => (
            <DataPoint key={p.x} x={p.x} y={p.y} color="var(--viz-data)" />
          ))}
          {hollowPoints.map((p) => (
            <DataPoint key={p.x} x={p.x} y={p.y} color="var(--viz-highlight)" hollow />
          ))}
        </>
      )}
    </Plot>
  )
}
