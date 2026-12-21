import { cn, type WithBasicProps } from '@/lib/utils'

type ReadoutProps = WithBasicProps<React.PropsWithChildren>

/** Narrates the current state of a widget in words. Screen readers hear the changes. */
export function Readout({ children, className, style }: ReadoutProps) {
  return (
    <div
      aria-live="polite"
      className={cn(
        'bg-muted/50 text-foreground border-primary/40 rounded-lg border-l-4 px-4 py-3 text-sm/relaxed md:text-base/relaxed',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  )
}

/** A number inside a readout: mono, tabular digits. */
export function Num({ children }: React.PropsWithChildren) {
  return <span className="font-mono font-semibold tabular-nums">{children}</span>
}
