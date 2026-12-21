import { ChevronRightIcon } from 'lucide-react'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn, type WithBasicProps } from '@/lib/utils'

type MathRevealProps = WithBasicProps<
  React.PropsWithChildren<{
    /** Button text. */
    label?: string
  }>
>

/** Hides the formal math behind a "Show the math" toggle. The plain-words idea stays outside. */
export default function MathReveal({ label = 'Show the math', children, className, style }: MathRevealProps) {
  return (
    <Collapsible className={cn('rounded-lg border', className)} style={style}>
      <CollapsibleTrigger className="group hover:bg-muted/50 flex w-full cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-left text-sm font-medium">
        <ChevronRightIcon aria-hidden className="size-4 transition-transform group-data-[state=open]:rotate-90" />
        {label}
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-3 border-t px-4 py-3 text-sm/relaxed md:text-base/relaxed">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}
