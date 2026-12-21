import { useState } from 'react'

import { TryThis as GoalCard } from '@/components/lesson'

export type TryThisGoal = {
  id: string
  label: React.ReactNode
  /** True while the goal's condition holds. Once true, the goal stays ticked. */
  done: boolean
}

type TryThisProps = {
  goals: TryThisGoal[]
}

/**
 * "Try this" goals for a widget, built on the shared `TryThis`.
 * A goal ticks the first time its condition is met and stays ticked: the reader's state moves on.
 */
export default function TryThis({ goals }: TryThisProps) {
  const [achieved, setAchieved] = useState<ReadonlySet<string>>(() => new Set())
  const newlyDone = goals.filter((goal) => goal.done && !achieved.has(goal.id))
  if (newlyDone.length > 0) {
    // Store information from this render (React's "adjust state during render" pattern).
    setAchieved(new Set([...achieved, ...newlyDone.map((goal) => goal.id)]))
  }

  return (
    <>
      {goals.map((goal) => (
        <GoalCard key={goal.id} done={goal.done || achieved.has(goal.id)}>
          {goal.label}
        </GoalCard>
      ))}
    </>
  )
}
