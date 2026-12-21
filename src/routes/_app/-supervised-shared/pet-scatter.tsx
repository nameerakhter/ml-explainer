import { DataPoint, Heatmap2D, Plot, type PlotContextValue } from '@/components/viz'
import { type Pet, PET_RANGES } from '@/lib/ml/datasets/pets'

/** Class colors for the pets: cat = class A (circle), dog = class B (triangle). */
export const PET_COLORS = ['var(--viz-class-a)', 'var(--viz-class-b)'] as const

/** Legend entries for cats and dogs, with their marker shapes. */
export const PET_LEGEND = [
  { label: 'Cat', color: PET_COLORS[0], shape: 'circle' as const },
  { label: 'Dog', color: PET_COLORS[1], shape: 'triangle' as const },
]

/** Pets as generic {x, y, label} points: x = weight, y = height. */
export function petToPoint(pet: Pet) {
  return { x: pet.weight, y: pet.height, label: pet.label }
}

type PetScatterProps = {
  label: string
  pets: Pet[]
  /** Drawn under the pets: regions, split lines, etc. */
  background?: (plot: PlotContextValue) => React.ReactNode
  /** Drawn on top of the pets. */
  children?: (plot: PlotContextValue) => React.ReactNode
  /** Per-pet styling. */
  markerProps?: (pet: Pet, index: number) => { faded?: boolean; highlighted?: boolean }
  /** Click or tap on the plot area, in data units (kg, cm). */
  onPick?: (point: { weight: number; height: number }) => void
  /** Makes the plot area focusable for keyboard control. */
  onKeyDown?: React.KeyboardEventHandler<SVGRectElement>
  onBlur?: React.FocusEventHandler<SVGRectElement>
}

/** Weight vs height scatter of cats (circles) and dogs (triangles), built on the kit `Plot`. */
export function PetScatter({ label, pets, background, children, markerProps, onPick, onKeyDown, onBlur }: PetScatterProps) {
  const interactive = Boolean(onPick || onKeyDown)
  return (
    <Plot
      label={interactive ? 'Cats and dogs plotted by weight and height' : label}
      xDomain={[PET_RANGES.weight.min, PET_RANGES.weight.max]}
      yDomain={[PET_RANGES.height.min, PET_RANGES.height.max]}
      xLabel="Weight (kg)"
      yLabel="Height (cm)"
      aspectRatio={1.45}
      maxHeight={460}
      minHeight={240}
    >
      {(plot) => (
        <>
          {background?.(plot)}
          {pets.map((pet, index) => {
            const style = markerProps?.(pet, index)
            return (
              <DataPoint
                key={index}
                x={pet.weight}
                y={pet.height}
                color={PET_COLORS[pet.label === 1 ? 1 : 0]}
                shape={pet.label === 1 ? 'triangle' : 'circle'}
                radius={5.5}
                ring={style?.highlighted}
                opacity={style?.faded ? 0.3 : 1}
              />
            )
          })}
          {children?.(plot)}
          {interactive ? (
            <rect
              x={plot.margin.left}
              y={plot.margin.top}
              width={plot.innerWidth}
              height={plot.innerHeight}
              fill="transparent"
              role="application"
              aria-label={label}
              tabIndex={onKeyDown ? 0 : undefined}
              onKeyDown={onKeyDown}
              onBlur={onBlur}
              onClick={(event) => {
                const point = plot.toData(event.clientX, event.clientY)
                onPick?.({ weight: point.x, height: point.y })
              }}
              className="cursor-crosshair focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
            />
          ) : null}
        </>
      )}
    </Plot>
  )
}

/** Decision regions for a two-class pet classifier: P(dog) at every spot. */
export function PetRegions({
  predict,
  resolution = 56,
}: {
  predict: (weight: number, height: number) => { label: number; confidence: number }
  resolution?: number
}) {
  return (
    <Heatmap2D
      resolution={resolution}
      fn={(weight, height) => {
        const { label, confidence } = predict(weight, height)
        return label === 1 ? confidence : 1 - confidence
      }}
    />
  )
}
