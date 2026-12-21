import { MousePointerClickIcon, RotateCcwIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Legend, type LegendItem } from '@/components/viz/legend'
import { cn, type WithBasicProps } from '@/lib/utils'

type PlaygroundProps = WithBasicProps<
  React.PropsWithChildren<{
    title?: React.ReactNode
    /** What to do here, in one sentence. */
    description?: React.ReactNode
    /** Key for the canvas. Rendered before it. */
    legend?: LegendItem[]
    /** The canvas: usually a `Plot`. */
    children?: React.ReactNode
    /** `Readout` that narrates the state in words. Rendered right under the canvas. */
    readout?: React.ReactNode
    /** Sliders, buttons, `StepControls`. */
    controls?: React.ReactNode
    /** `TryThis` goals, notes on what each control does. */
    footer?: React.ReactNode
    /** Shows a Reset button in the header. */
    onReset?: () => void
  }>
>

/** Frame for an interactive widget: header, legend, canvas, readout, controls, goals. */
export function Playground({
  title,
  description,
  legend,
  children,
  readout,
  controls,
  footer,
  onReset,
  className,
  style,
}: PlaygroundProps) {
  return (
    <div
      role="group"
      aria-label={typeof title === 'string' ? title : 'Interactive playground'}
      className={cn(
        'flex flex-col overflow-hidden rounded-xl border bg-card shadow-[0_1px_0_0_var(--border)]',
        className,
      )}
      style={style}
    >
      {title || description || onReset ? (
        <div className="flex items-start gap-3 border-b bg-paper px-4 py-3 md:px-6">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
              <MousePointerClickIcon className="size-3.5" aria-hidden="true" />
              Try it
            </p>
            {title ? (
              <p className="font-display text-lg/snug font-semibold">{title}</p>
            ) : null}
            {description ? (
              <p className="text-sm/relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {onReset ? (
            <Button variant="ghost" size="sm" onClick={onReset}>
              <RotateCcwIcon data-icon="inline-start" />
              Reset
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-5 p-4 md:p-6">
        {legend?.length ? <Legend items={legend} /> : null}
        {children ? <div className="min-w-0">{children}</div> : null}
        {readout}
        {controls ? (
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">{controls}</div>
        ) : null}
        {footer ? (
          <div className="flex flex-col gap-3 border-t pt-5">{footer}</div>
        ) : null}
      </div>
    </div>
  )
}
