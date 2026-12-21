import { cn, type WithBasicProps } from '@/lib/utils'

type ReadoutProps = WithBasicProps<React.PropsWithChildren>

/** Live sentence(s) that say the widget's state in words. Screen readers hear updates politely. */
export default function Readout({ children, className, style }: ReadoutProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('bg-muted/50 text-foreground/90 rounded-lg px-4 py-3 text-sm/relaxed', className)}
      style={style}
    >
      {children}
    </div>
  )
}
