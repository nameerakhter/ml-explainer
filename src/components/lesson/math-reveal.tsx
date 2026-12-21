import { ChevronDownIcon, SigmaIcon } from 'lucide-react'
import { useState } from 'react'

import { Tex } from './tex'

import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { cn, type WithBasicProps } from '@/lib/utils'

export type MathStep = {
  /** KaTeX source for this step. */
  tex: string
  /** Plain-words explanation of the step. */
  explain?: React.ReactNode
}

type MathRevealProps = WithBasicProps<
  React.PropsWithChildren<{
    /** The steps, revealed one at a time. */
    steps: MathStep[]
    /** Button text. Default "Show the math". */
    label?: string
  }>
>

/**
 * The idea in plain words first (children); "Show the math" opens
 * the formula step by step, so the reader is never hit by a wall of symbols.
 */
export function MathReveal({
  steps,
  label = 'Show the math',
  children,
  className,
  style,
}: MathRevealProps) {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(1)
  // When the step buttons go away, focus moves to this step so it does not drop to <body>.
  const [focusStep, setFocusStep] = useState<number | null>(null)
  const visible = steps.slice(0, shown)

  function reveal(count: number) {
    if (count >= steps.length) setFocusStep(shown)
    setShown(Math.min(count, steps.length))
  }

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className={cn('flex flex-col rounded-xl border bg-card', className)}
      style={style}
    >
      <div className="flex flex-col gap-3 p-4 md:p-5">
        <div className="text-[0.95rem]/relaxed">{children}</div>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="self-start">
            <SigmaIcon data-icon="inline-start" />
            {open ? 'Hide the math' : label}
            <ChevronDownIcon
              data-icon="inline-end"
              className={cn('transition-transform', open ? 'rotate-180' : null)}
            />
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <div className="flex flex-col gap-4 border-t bg-paper p-4 md:p-5">
          <ol className="flex flex-col gap-4">
            {visible.map((step, index) => (
              <li
                key={index}
                ref={index === focusStep ? focusOnMount : undefined}
                tabIndex={index === focusStep ? -1 : undefined}
                className="flex gap-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span
                  aria-hidden="true"
                  className="tabular mt-3 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary"
                >
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Tex block className="bg-card">
                    {step.tex}
                  </Tex>
                  {step.explain ? (
                    <p className="text-sm/relaxed text-muted-foreground">
                      {step.explain}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
          {shown < steps.length ? (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => reveal(shown + 1)}>
                Next step ({shown + 1} of {steps.length})
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => reveal(steps.length)}
              >
                Show all
              </Button>
            </div>
          ) : null}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function focusOnMount(node: HTMLLIElement | null) {
  node?.focus()
}
