import { toneStyle, trackTone } from '@/components/ui/track-tone'

/** Grid position of a unit cube: x goes right, z goes left, y goes up. */
type Cube = [x: number, y: number, z: number]

type Structure = {
  cubes: Cube[]
  /** Where a block is missing or does not fit. */
  holes?: Cube[]
  ball?: Cube
  rods?: [Cube, Cube][]
}

const STRUCTURES: Record<string, Structure> = {
  'start-here': {
    cubes: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 2, 0],
      [1, 0, 0],
      [1, 1, 0],
      [2, 0, 0],
    ],
    ball: [0, 3, 0],
  },
  supervised: {
    cubes: [
      [0, 0, 0],
      [1.4, 0, 0],
      [1.4, 1, 0],
      [2.8, 0, 0],
      [2.8, 1, 0],
      [2.8, 2, 0],
    ],
    rods: [
      [
        [0, 1.3, 0],
        [2.8, 3.3, 0],
      ],
    ],
  },
  generalization: {
    cubes: [
      [0, 0, 0],
      [1, 0, 0],
      [2, 0, 0],
      [0, 0, 1],
      [2, 0, 1],
      [0, 0, 2],
      [1, 0, 2],
      [2, 0, 2],
      [1, 1.6, 1],
    ],
    holes: [
      [1, 0, 1],
      [3.6, 0, 0],
      [3.6, 1, 0],
    ],
  },
  unsupervised: {
    cubes: [
      [0, 0, 2.6],
      [0, 1, 2.6],
      [1, 0, 0],
      [2, 0, 0],
      [4, 0, 1],
    ],
  },
  'neural-networks': {
    cubes: [
      [0, 0, 0],
      [0, 2, 0],
      [2, 0, 0],
      [2, 1, 0],
      [2, 2, 0],
      [4, 1, 0],
    ],
    rods: [
      [
        [0, 0.5, 0],
        [4, 1.5, 0],
      ],
      [
        [0, 2.5, 0],
        [4, 1.5, 0],
      ],
      [
        [0, 0.5, 0],
        [2, 2.5, 0],
      ],
      [
        [0, 2.5, 0],
        [2, 0.5, 0],
      ],
    ],
  },
  'deep-learning': {
    cubes: [
      ...[0, 1, 2].flatMap((x) => [0, 1, 2].map((z): Cube => [x, 0, z])),
      [0.5, 1, 0.5],
      [1.5, 1, 0.5],
      [0.5, 1, 1.5],
      [1.5, 1, 1.5],
      [1, 2, 1],
    ],
  },
  beyond: {
    cubes: [
      [1.5, 1.5, 0],
      [1.5, 3.2, 0],
      [1.5, -0.2, 0],
      [-0.4, 1.5, 0],
      [3.4, 1.5, 0],
    ],
  },
}

const UNIT = 20
const HALF_WIDTH = UNIT * 0.866
const HALF_HEIGHT = UNIT * 0.5

/** Screen position of the lower front corner of a cube. */
function project([x, y, z]: Cube) {
  return [(x - z) * HALF_WIDTH, (x + z) * HALF_HEIGHT - y * UNIT] as const
}

function faces(cube: Cube) {
  const [px, py] = project(cube)
  const top = py - UNIT
  const left = px - HALF_WIDTH
  const right = px + HALF_WIDTH
  return {
    top: `${px},${top} ${right},${top - HALF_HEIGHT} ${px},${top - UNIT} ${left},${top - HALF_HEIGHT}`,
    left: `${px},${py} ${px},${top} ${left},${top - HALF_HEIGHT} ${left},${py - HALF_HEIGHT}`,
    right: `${px},${py} ${px},${top} ${right},${top - HALF_HEIGHT} ${right},${py - HALF_HEIGHT}`,
  }
}

/** Static isometric drawing of the block structure that stands for a track. */
export default function TrackStructure({ trackId }: { trackId: string }) {
  const structure = STRUCTURES[trackId]
  if (!structure) return null

  const { cubes, holes = [], ball, rods = [] } = structure
  const points = [...cubes, ...holes, ...(ball ? [ball] : [])].map(project)
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const minX = Math.min(...xs) - HALF_WIDTH - 2
  const minY = Math.min(...ys) - 2 * UNIT - 2
  const width = Math.max(...xs) + HALF_WIDTH + 2 - minX
  const height = Math.max(...ys) + 2 - minY
  // Far cubes first, so near cubes paint over them.
  const sorted = [...cubes].sort(
    (a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]),
  )

  return (
    <svg
      viewBox={`${minX} ${minY} ${width} ${height}`}
      className="h-28 w-full"
      style={toneStyle(trackTone(trackId))}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {holes.map((cube) => (
        <polygon
          key={cube.join()}
          points={faces(cube).top}
          fill="none"
          stroke="var(--c)"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
      ))}
      {sorted.map((cube) => {
        const { top, left, right } = faces(cube)
        return (
          <g key={cube.join()}>
            <polygon
              points={top}
              fill="color-mix(in oklab, var(--c) 70%, white)"
            />
            <polygon points={left} fill="var(--c)" />
            <polygon
              points={right}
              fill="color-mix(in oklab, var(--c) 78%, var(--ink))"
            />
          </g>
        )
      })}
      {rods.map(([from, to]) => {
        const [x1, y1] = project(from)
        const [x2, y2] = project(to)
        return (
          <line
            key={`${from.join()}-${to.join()}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--foreground)"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        )
      })}
      {ball ? (
        <circle
          cx={project(ball)[0]}
          cy={project(ball)[1] + UNIT / 3}
          r={UNIT / 2}
          fill="var(--foreground)"
        />
      ) : null}
    </svg>
  )
}
