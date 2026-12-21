import { ChevronDown } from 'lucide-react'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn, type WithBasicProps } from '@/lib/utils'

type MathRevealProps = WithBasicProps<
  React.PropsWithChildren<{
    /** Button text, default "Show the math". */
    label?: string
  }>
>

/** The words come first; the symbols sit behind this toggle. */
export function MathReveal({ label = 'Show the math', children, className, style }: MathRevealProps) {
  return (
    <Collapsible className={cn('border-border rounded-xl border', className)} style={style}>
      <CollapsibleTrigger className="group text-foreground hover:bg-muted/50 focus-visible:ring-ring/50 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-4 py-2 text-left text-sm font-medium outline-none focus-visible:ring-3">
        <span>{label}</span>
        <ChevronDown aria-hidden className="size-4 transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-3 px-4 pb-4 text-sm/relaxed md:text-base/relaxed">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}
