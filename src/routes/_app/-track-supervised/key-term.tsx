import { cn, type WithBasicProps } from '@/lib/utils'

type KeyTermProps = WithBasicProps<
  React.PropsWithChildren<{
    /** One-sentence definition. Shown on hover; the prose around the term also defines it. */
    definition: string
  }>
>

/** A new term, marked on first use. */
export function KeyTerm({ definition, children, className, style }: KeyTermProps) {
  return (
    <dfn
      title={definition}
      className={cn(
        'decoration-primary/50 text-foreground font-semibold not-italic underline decoration-dotted underline-offset-4',
        className,
      )}
      style={style}
    >
      {children}
    </dfn>
  )
}
