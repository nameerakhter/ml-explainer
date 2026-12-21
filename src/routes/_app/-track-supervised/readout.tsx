import { cn, type WithBasicProps } from '@/lib/utils'

type ReadoutProps = WithBasicProps<React.PropsWithChildren>

/** Live sentence that says the widget state in words. Screen readers hear changes. */
export function Readout({ children, className, style }: ReadoutProps) {
  return (
    <div
      aria-live="polite"
      className={cn(
        'border-ml-accent bg-ml-accent/5 text-foreground rounded-r-lg border-l-4 px-4 py-2.5 text-sm/relaxed',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  )
}
