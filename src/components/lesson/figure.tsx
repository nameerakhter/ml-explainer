import { Legend, type LegendItem } from '@/components/viz/legend'
import { cn, type WithBasicProps } from '@/lib/utils'

type FigureProps = WithBasicProps<
  React.PropsWithChildren<{
    title?: React.ReactNode
    /** One or two sentences under the visual: what to notice. */
    caption?: React.ReactNode
    /** Key for the visual. Rendered before it, so readers know what they look at. */
    legend?: LegendItem[]
  }>
>

/** Numbered figure ("Figure 3"). Numbers come from CSS counters, in page order. */
export function Figure({
  title,
  caption,
  legend,
  children,
  className,
  style,
}: FigureProps) {
  return (
    <figure
      className={cn(
        'figure-counted flex flex-col gap-4 rounded-xl border bg-card p-4 md:p-6',
        className,
      )}
      style={style}
    >
      <div className="flex flex-col gap-1">
        <p className="figure-number text-xs font-semibold tracking-wider text-muted-foreground uppercase" />
        {title ? (
          <p className="font-display text-lg/snug font-semibold">{title}</p>
        ) : null}
      </div>
      {legend?.length ? <Legend items={legend} /> : null}
      <div className="min-w-0">{children}</div>
      {caption ? (
        <figcaption className="border-t pt-3 text-sm/relaxed text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
