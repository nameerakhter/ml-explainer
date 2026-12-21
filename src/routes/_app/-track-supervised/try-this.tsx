import { CheckCircle2Icon, CircleIcon } from 'lucide-react'
import { useState } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

type TryThisListProps = WithBasicProps<React.PropsWithChildren>

/** Box that groups 1–3 `TryThis` goals under a "Try this" heading. */
export function TryThisList({ children, className, style }: TryThisListProps) {
  return (
    <div
      className={cn('border-border bg-muted/30 rounded-lg border border-dashed px-4 py-3', className)}
      style={style}
    >
      <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
        Try this
      </p>
      <ul className="space-y-1.5">{children}</ul>
    </div>
  )
}

type TryThisProps = React.PropsWithChildren<{
  /** True when the goal is met right now. Once met, the goal stays ticked. */
  done: boolean
}>

export function TryThis({ done, children }: TryThisProps) {
  const [achieved, setAchieved] = useState(done)
  if (done && !achieved) setAchieved(true)

  return (
    <li className="flex items-start gap-2 text-sm/relaxed">
      {achieved ? (
        <CheckCircle2Icon
          aria-hidden
          className="text-ml-regression-line mt-0.5 size-4 shrink-0"
        />
      ) : (
        <CircleIcon aria-hidden className="text-muted-foreground mt-0.5 size-4 shrink-0" />
      )}
      <span className={cn(achieved && 'text-muted-foreground')}>
        {children}
        <span className="sr-only">{achieved ? ' (done)' : ' (not done yet)'}</span>
      </span>
    </li>
  )
}
