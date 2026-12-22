import { ICON_SIZE } from '@/lib/ml/datasets/pixel-icons'
import { cn, type WithBasicProps } from '@/lib/utils'

type PixelGridProps = WithBasicProps<{
  /** 64 values from 0 (paper) to 1 (ink). */
  pixels: number[]
  /** What the picture shows, for screen readers. Leave out when text next to it says so. */
  label?: string
}>

export function PixelGrid({ pixels, label, className, style }: PixelGridProps) {
  return (
    <svg
      viewBox={`0 0 ${ICON_SIZE} ${ICON_SIZE}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      shapeRendering="crispEdges"
      className={cn('aspect-square rounded-sm border bg-background', className)}
      style={style}
    >
      <PixelRects pixels={pixels} />
    </svg>
  )
}

/** The squares alone, for drawing a picture inside another SVG (1 unit per pixel). */
export function PixelRects({ pixels }: { pixels: number[] }) {
  return pixels.map((value, i) => (
    <rect
      key={i}
      x={i % ICON_SIZE}
      y={Math.floor(i / ICON_SIZE)}
      width={1}
      height={1}
      fill="var(--foreground)"
      fillOpacity={value}
    />
  ))
}
