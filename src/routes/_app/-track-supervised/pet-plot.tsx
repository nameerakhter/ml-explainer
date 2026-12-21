import * as d3 from 'd3'

import { CLASS_COLORS, ClassMarker } from './class-marker'
import { PlotAxes, svgPoint } from './plot-axes'

import { PET_RANGES, type Pet } from '@/lib/ml/datasets/pets'

export const PET_PLOT = { width: 480, height: 330, margin: { top: 14, right: 14, bottom: 46, left: 50 } }

export const petX = d3
  .scaleLinear()
  .domain([PET_RANGES.weight.min, PET_RANGES.weight.max])
  .range([PET_PLOT.margin.left, PET_PLOT.width - PET_PLOT.margin.right])

export const petY = d3
  .scaleLinear()
  .domain([PET_RANGES.height.min, PET_RANGES.height.max])
  .range([PET_PLOT.height - PET_PLOT.margin.bottom, PET_PLOT.margin.top])

/** Pets as generic {x, y, label} points: x = weight, y = height. */
export function petToPoint(pet: Pet) {
  return { x: pet.weight, y: pet.height, label: pet.label }
}

type PetPlotProps = React.PropsWithChildren<{
  label: string
  pets: Pet[]
  /** Drawn under the pets, above the grid: regions, split lines, etc. */
  background?: React.ReactNode
  /** Per-pet styling. */
  markerProps?: (pet: Pet, index: number) => { faded?: boolean; highlighted?: boolean }
  /** Click or tap on the plot area, in data units (kg, cm). */
  onPick?: (point: { weight: number; height: number }) => void
  onKeyDown?: React.KeyboardEventHandler<SVGSVGElement>
  onBlur?: React.FocusEventHandler<SVGSVGElement>
  /** Makes the SVG focusable (for keyboard control). */
  focusable?: boolean
}>

/** Weight vs height scatter of cats (circles) and dogs (triangles). Children draw on top. */
export function PetPlot({
  label,
  pets,
  background,
  markerProps,
  onPick,
  onKeyDown,
  onBlur,
  focusable = false,
  children,
}: PetPlotProps) {
  return (
    <svg
      viewBox={`0 0 ${PET_PLOT.width} ${PET_PLOT.height}`}
      className="focus-visible:ring-ring/60 h-auto w-full touch-pan-y rounded-md focus-visible:ring-4 focus-visible:outline-hidden"
      role={focusable ? 'application' : 'img'}
      aria-label={label}
      tabIndex={focusable ? 0 : undefined}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      onClick={
        onPick
          ? (event) => {
            const p = svgPoint(event)
            const weight = petX.invert(p.x)
            const height = petY.invert(p.y)
            const inside =
              weight >= PET_RANGES.weight.min &&
              weight <= PET_RANGES.weight.max &&
              height >= PET_RANGES.height.min &&
              height <= PET_RANGES.height.max
            if (inside) onPick({ weight, height })
          }
          : undefined
      }
      style={onPick ? { cursor: 'crosshair' } : undefined}
    >
      <PlotAxes x={petX} y={petY} xLabel="Weight (kg)" yLabel="Height (cm)" />
      {background}
      {pets.map((pet, index) => (
        <ClassMarker
          key={index}
          cx={petX(pet.weight)}
          cy={petY(pet.height)}
          label={pet.label}
          {...markerProps?.(pet, index)}
        />
      ))}
      {children}
    </svg>
  )
}

type RegionGridProps = {
  /** Class and confidence (0.5–1) at a point given in data units. */
  predict: (weight: number, height: number) => { label: number; confidence: number }
  columns?: number
  rows?: number
  /** Light shading only, for small multiples. */
  opacityScale?: number
}

/** Colors the plot area by the predicted class. Stronger color = more confident. */
export function RegionGrid({ predict, columns = 60, rows = 42, opacityScale = 1 }: RegionGridProps) {
  const [x0, x1] = petX.range()
  const [y1, y0] = petY.range()
  const cellW = (x1 - x0) / columns
  const cellH = (y1 - y0) / rows
  const cells: React.ReactNode[] = []
  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) {
      const cx = x0 + (c + 0.5) * cellW
      const cy = y0 + (r + 0.5) * cellH
      const { label, confidence } = predict(petX.invert(cx), petY.invert(cy))
      cells.push(
        <rect
          key={`${c}-${r}`}
          x={x0 + c * cellW}
          y={y0 + r * cellH}
          width={cellW}
          height={cellH}
          fill={CLASS_COLORS[label === 1 ? 1 : 0]}
          fillOpacity={(0.08 + 0.22 * (confidence - 0.5) * 2) * opacityScale}
        />,
      )
    }
  }
  return (
    <g aria-hidden shapeRendering="crispEdges">
      {cells}
    </g>
  )
}
