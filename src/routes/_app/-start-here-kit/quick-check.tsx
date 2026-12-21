import { CheckCircle2, XCircle } from 'lucide-react'
import { useId, useState } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

export type QuickCheckOption = {
  label: React.ReactNode
  correct?: boolean
  /** Why this answer is right or wrong. */
  feedback: React.ReactNode
}

type QuickCheckProps = WithBasicProps<{
  question: React.ReactNode
  options: QuickCheckOption[]
}>

/** One multiple-choice question with feedback for every answer. Not graded. */
export function QuickCheck({ question, options, className, style }: QuickCheckProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const id = useId()
  const pickedOption = picked === null ? null : options[picked]

  return (
    <div
      role="group"
      aria-labelledby={`${id}-q`}
      className={cn('border-border bg-card rounded-xl border p-4  md:px-5', className)}
      style={style}
    >
      <p className="text-primary mb-1 text-xs font-semibold tracking-wider uppercase">
        Quick check
      </p>
      <p id={`${id}-q`} className="text-foreground mb-3 font-medium">
        {question}
      </p>
      <div className="grid gap-2">
        {options.map((option, index) => {
          const isPicked = picked === index
          return (
            <button
              key={index}
              type="button"
              aria-pressed={isPicked}
              onClick={() => setPicked(index)}
              className={cn(
                'border-border hover:bg-muted/60 focus-visible:ring-ring/50 flex min-h-11 items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm/relaxed outline-none focus-visible:ring-3',
                isPicked && option.correct && 'border-primary bg-primary/10',
                isPicked && !option.correct && 'border-destructive/60 bg-destructive/10',
              )}
            >
              <span className="text-muted-foreground font-mono text-xs/6">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>
      <div aria-live="polite" className="mt-3 text-sm/relaxed empty:mt-0">
        {pickedOption ? (
          <div className="flex items-start gap-2">
            {pickedOption.correct ? (
              <CheckCircle2 aria-hidden className="text-primary mt-0.5 size-4 shrink-0" />
            ) : (
              <XCircle aria-hidden className="text-destructive mt-0.5 size-4 shrink-0" />
            )}
            <div>
              <span className="font-semibold">{pickedOption.correct ? 'Yes. ' : 'Not quite. '}</span>
              {pickedOption.feedback}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
