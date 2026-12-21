import type { PlotContextValue } from '@/components/viz'

/** The `x` and `y` scales of a shared `Plot`. */
export type Scales = Pick<PlotContextValue, 'x' | 'y'>

type DecisionMapProps = {
  scales: Scales
  /** Probability of class 1 at every cell centre, row by row from the top (length = resolution²). */
  probabilities: ArrayLike<number>
  resolution: number
  /** Max fill opacity for a fully confident cell. */
  strength?: number
}

/** Grid of cells for `decisionGrid`: centre points (x, y) of each cell, row by row from the top. */
export function decisionGrid(xDomain: [number, number], yDomain: [number, number], resolution: number) {
  const points: [number, number][] = []
  for (let row = 0; row < resolution; row++) {
    const y = yDomain[1] - ((row + 0.5) / resolution) * (yDomain[1] - yDomain[0])
    for (let col = 0; col < resolution; col++) {
      const x = xDomain[0] + ((col + 0.5) / resolution) * (xDomain[1] - xDomain[0])
      points.push([x, y])
    }
  }
  return points
}

/** Background of colored cells: orange where the model says class 1, blue for class 0. Paler = less sure. */
export default function DecisionMap({ scales, probabilities, resolution, strength = 0.45 }: DecisionMapProps) {
  const [x0, x1] = scales.x.domain()
  const [y0, y1] = scales.y.domain()
  const cellW = Math.abs(scales.x(x1) - scales.x(x0)) / resolution
  const cellH = Math.abs(scales.y(y1) - scales.y(y0)) / resolution
  const left = Math.min(scales.x(x0), scales.x(x1))
  const top = Math.min(scales.y(y0), scales.y(y1))
  const cells: React.ReactNode[] = []
  for (let row = 0; row < resolution; row++) {
    for (let col = 0; col < resolution; col++) {
      const p = probabilities[row * resolution + col]
      cells.push(
        <rect
          key={row * resolution + col}
          x={left + col * cellW}
          y={top + row * cellH}
          width={cellW + 0.6}
          height={cellH + 0.6}
          fill={p >= 0.5 ? 'var(--viz-class-b)' : 'var(--viz-class-a)'}
          fillOpacity={Math.abs(p - 0.5) * 2 * strength}
        />,
      )
    }
  }
  return <g aria-hidden>{cells}</g>
}
