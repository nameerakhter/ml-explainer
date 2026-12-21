import { MessageSquareTextIcon } from 'lucide-react'

import { cn, type WithBasicProps } from '@/lib/utils'

type ReadoutProps = WithBasicProps<React.PropsWithChildren>

/**
 * Live sentence(s) that narrate the widget state in words:
 * "Your line misses by $12k on average." Screen readers hear updates politely.
 */
export function Readout({ children, className, style }: ReadoutProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        'flex gap-3 rounded-lg border border-primary/15 bg-accent/50 px-4 py-3 text-[0.95rem]/relaxed text-foreground',
        className,
      )}
      style={style}
    >
      <MessageSquareTextIcon
        className="mt-1 size-4 shrink-0 text-primary"
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
    </div>
  )
}

type ValueProps = WithBasicProps<React.PropsWithChildren<{ color?: string }>>

/** A number inside prose or a readout, in tabular mono digits. */
export function Value({ children, color, className, style }: ValueProps) {
  return (
    <span
      className={cn('tabular font-medium whitespace-nowrap', className)}
      style={{ color, ...style }}
    >
      {children}
    </span>
  )
}

type StatProps = WithBasicProps<{
  label: React.ReactNode
  value: React.ReactNode
  /** Small text under the value, e.g. "lower is better". */
  hint?: React.ReactNode
}>

/** Metric tile: label + big mono value. Use 2–4 of them in a grid. */
export function Stat({ label, value, hint, className, style }: StatProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-0.5 rounded-lg bg-muted/60 px-4 py-3',
        className,
      )}
      style={style}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="tabular text-lg font-semibold">{value}</span>
      {hint ? (
        <span className="text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </div>
  )
}
