import { cn, type WithBasicProps } from '@/lib/utils'

/** [center x, center y, radius x, radius y] on a 280 × 200 map. */
type Ring = [number, number, number, number]

type TrackTileProps = WithBasicProps<{
  trackId: string
  /** 0 to 1. Fills rings from the outside to the inside. */
  progress: number
}>

/** A small contour map. Each track has its own shape of land. */
export default function TrackTile({
  trackId,
  progress,
  className,
  style,
}: TrackTileProps) {
  const rings = [...(SHAPES[trackId] ?? SHAPES['start-here'])].sort(
    (a, b) => b[2] * b[3] - a[2] * a[3],
  )
  const filled = Math.round(progress * rings.length)
  const [markerX, markerY] = rings[rings.length - 1]

  return (
    <svg
      viewBox="0 0 280 200"
      aria-hidden="true"
      className={cn(
        'pointer-events-none rounded-lg border bg-paper',
        className,
      )}
      style={style}
    >
      {trackId === 'supervised' ? (
        <path
          d="M160 0C130 60 150 130 118 200"
          fill="none"
          className="stroke-brand-3"
          strokeWidth={2}
          strokeDasharray="6 5"
        />
      ) : null}
      {rings.map((ring, index) => (
        <path
          key={index}
          d={ringPath(ring)}
          className={
            index < filled
              ? 'fill-primary/10 stroke-primary'
              : 'fill-none stroke-input'
          }
          strokeWidth={index < filled ? 2.5 : 1}
        />
      ))}
      <circle
        cx={markerX}
        cy={markerY}
        r={6}
        className="fill-brand-2 stroke-brand-ink"
        strokeWidth={2}
      />
    </svg>
  )
}

/** A slightly uneven closed ellipse, so the rings read as land. */
function ringPath([cx, cy, rx, ry]: Ring) {
  const points = Array.from({ length: 48 }, (_, i) => {
    const angle = (i / 48) * 2 * Math.PI
    const wobble = 1 + 0.07 * Math.sin(3 * angle + cx / 40)
    const x = cx + rx * wobble * Math.cos(angle)
    const y = cy + ry * wobble * Math.sin(angle)
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}

function nested(cx: number, cy: number, sizes: number[], squash = 0.7): Ring[] {
  return sizes.map((size) => [cx, cy, size, size * squash])
}

const SHAPES: Record<string, Ring[]> = {
  // one bowl
  'start-here': nested(140, 100, [120, 104, 88, 72, 56, 40, 24]),
  // a ridge that divides
  supervised: [
    ...nested(70, 90, [58, 42, 26, 12], 1),
    ...nested(212, 115, [58, 42, 26, 12], 1),
  ],
  // two valleys
  generalization: [
    ...nested(92, 100, [84, 62, 40, 20]),
    ...nested(208, 100, [60, 44, 28, 14], 1),
  ],
  // three basins
  unsupervised: [
    ...nested(74, 68, [60, 40, 20]),
    ...nested(204, 66, [62, 42, 22]),
    ...nested(140, 148, [58, 38, 18]),
  ],
  // stacked terraces
  'neural-networks': [0, 1, 2, 3, 4, 5, 6].map((level) => [
    140,
    128 - level * 11,
    126 - level * 16,
    62 - level * 7,
  ]),
  // a repeating grid
  'deep-learning': [50, 110, 170, 230].flatMap((x): Ring[] => [
    [x, 68, 25, 25],
    [x, 132, 25, 25],
  ]),
  // scattered peaks
  beyond: [
    ...nested(62, 58, [38, 18], 0.9),
    ...nested(186, 46, [30, 12], 0.9),
    ...nested(118, 142, [44, 22], 0.8),
    ...nested(230, 132, [34, 15], 1),
  ],
}
