import { CheckCircle2Icon, CircleIcon } from 'lucide-react'
import { useState } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

export type TryThisGoal = {
  id: string
  label: React.ReactNode
  /** True while the goal's condition holds. Once true, the goal stays ticked. */
  done: boolean
}

type TryThisProps = WithBasicProps<{
  goals: TryThisGoal[]
}>

/** "Try this" goals for a widget. A goal ticks the first time its condition is met and stays ticked. */
export default function TryThis({ goals, className, style }: TryThisProps) {
  const [achieved, setAchieved] = useState<ReadonlySet<string>>(() => new Set())
  const newlyDone = goals.filter((goal) => goal.done && !achieved.has(goal.id))
  if (newlyDone.length > 0) {
    // Store information from this render (React's "adjust state during render" pattern).
    setAchieved(new Set([...achieved, ...newlyDone.map((goal) => goal.id)]))
  }
  const doneCount = goals.filter((goal) => goal.done || achieved.has(goal.id)).length

  return (
    <div className={cn('bg-muted/40 rounded-lg border border-dashed px-4 py-3', className)} style={style}>
      <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
        Try this · {doneCount}/{goals.length}
      </p>
      <ul className="space-y-1.5">
        {goals.map((goal) => {
          const isDone = goal.done || achieved.has(goal.id)
          return (
            <li key={goal.id} className="flex items-start gap-2 text-sm">
              {isDone ? (
                <CheckCircle2Icon aria-hidden className="text-primary mt-0.5 size-4 shrink-0" />
              ) : (
                <CircleIcon aria-hidden className="text-muted-foreground mt-0.5 size-4 shrink-0" />
              )}
              <span className={cn(isDone && 'text-muted-foreground')}>
                {goal.label}
                <span className="sr-only">{isDone ? ' (done)' : ' (not done yet)'}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
