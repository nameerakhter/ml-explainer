import { cn, type WithBasicProps } from '@/lib/utils'

export type LegendItem = {
  label: React.ReactNode
  /** A small inline SVG swatch, 16×16 viewBox. */
  swatch: React.ReactNode
}

type LegendProps = WithBasicProps<{ items: LegendItem[] }>

/** Legend placed before a visual. */
export default function Legend({ items, className, style }: LegendProps) {
  return (
    <ul className={cn('text-muted-foreground flex flex-wrap gap-x-4 gap-y-1.5 text-xs', className)} style={style}>
      {items.map((item, index) => (
        <li key={index} className="flex items-center gap-1.5">
          <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0">
            {item.swatch}
          </svg>
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  )
}

/** Common swatches. */
export const SWATCH = {
  class0: <circle cx="8" cy="8" r="5" fill="var(--ml-class-0)" stroke="var(--background)" strokeWidth={1.5} />,
  class1: <rect x="3" y="3" width="10" height="10" fill="var(--ml-class-1)" stroke="var(--background)" strokeWidth={1.5} />,
  line: (color: string, dash?: string) => (
    <line x1="1" y1="8" x2="15" y2="8" stroke={color} strokeWidth={2.5} strokeDasharray={dash} />
  ),
  area: (color: string, opacity = 0.35) => <rect x="1" y="2" width="14" height="12" rx="2" fill={color} opacity={opacity} />,
}
