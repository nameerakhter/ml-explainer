import { cn, type WithBasicProps } from '@/lib/utils'

type KeyTermProps = WithBasicProps<React.PropsWithChildren>

/** Marks the first use of a new term. The sentence around it must define it. */
export default function KeyTerm({ children, className, style }: KeyTermProps) {
  return (
    <dfn
      className={cn('text-foreground decoration-primary/60 font-semibold not-italic underline decoration-dotted underline-offset-4', className)}
      style={style}
    >
      {children}
    </dfn>
  )
}
