import { ChevronDownIcon } from 'lucide-react'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn, type WithBasicProps } from '@/lib/utils'

type MathRevealProps = WithBasicProps<
  React.PropsWithChildren<{
    /** Button text. Defaults to "Show the math". */
    label?: string
  }>
>

/** Hides formulas behind a button, so the plain-words idea comes first. */
export function MathReveal({ label = 'Show the math', children, className, style }: MathRevealProps) {
  return (
    <Collapsible className={cn('border-border rounded-xl border', className)} style={style}>
      <CollapsibleTrigger className="group hover:bg-muted/50 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold">
        {label}
        <ChevronDownIcon
          aria-hidden
          className="text-muted-foreground size-4 transition-transform group-data-[state=open]:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-border space-y-3 border-t p-4  text-sm/relaxed md:text-base/relaxed">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}
