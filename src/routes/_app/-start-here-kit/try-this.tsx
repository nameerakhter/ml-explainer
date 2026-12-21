import { CheckCircle2, Circle } from 'lucide-react'
import { useState } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

export type TryThisGoal = { id: string; label: React.ReactNode; done: boolean }

type TryThisProps = WithBasicProps<{ goals: TryThisGoal[] }>

/**
 * Goals for a widget. A goal ticks when its `done` flag becomes true, and stays ticked.
 */
export function TryThis({ goals, className, style }: TryThisProps) {
  const [achieved, setAchieved] = useState<string[]>([])
  const newlyDone = goals.filter((goal) => goal.done && !achieved.includes(goal.id))
  if (newlyDone.length > 0) {
    // Store "was ever done" from earlier renders (React's documented pattern, no effect needed).
    setAchieved([...achieved, ...newlyDone.map((goal) => goal.id)])
  }
  const doneCount = goals.filter((goal) => goal.done || achieved.includes(goal.id)).length

  return (
    <div
      className={cn('border-border rounded-lg border border-dashed px-4 py-3', className)}
      style={style}
    >
      <p className="text-foreground mb-2 flex items-center justify-between gap-2 text-sm font-semibold">
        <span>Try this</span>
        <span className="text-muted-foreground font-mono text-xs font-normal tabular-nums">
          {doneCount}/{goals.length} done
        </span>
      </p>
      <ul className="space-y-2">
        {goals.map((goal) => {
          const done = goal.done || achieved.includes(goal.id)
          return (
            <li key={goal.id} className="flex items-start gap-2 text-sm/relaxed">
              {done ? (
                <CheckCircle2 aria-hidden className="text-primary mt-0.5 size-4 shrink-0" />
              ) : (
                <Circle aria-hidden className="text-muted-foreground mt-0.5 size-4 shrink-0" />
              )}
              <span className={cn(done ? 'text-muted-foreground' : 'text-foreground')}>
                <span className="sr-only">{done ? 'Done: ' : 'Not done yet: '}</span>
                {goal.label}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
