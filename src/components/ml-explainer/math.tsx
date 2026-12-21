import { Tex } from '@/components/lesson/tex'
import { cn } from '@/lib/utils'

type MathProps = {
  children: string
  block?: boolean
  className?: string
}

/** KaTeX math. Same as `Tex` from `@/components/lesson`. */
export function MathFormula({ children, block = false, className }: MathProps) {
  return (
    <Tex block={block} className={cn(block ? 'my-4' : null, className)}>
      {children}
    </Tex>
  )
}
