import { CheckIcon, XIcon } from 'lucide-react'
import { useId, useState } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

export type QuickCheckOption = {
  label: React.ReactNode
  correct?: boolean
  /** Why this answer is right or wrong. Shown after the reader picks it. */
  feedback: React.ReactNode
}

type QuickCheckProps = WithBasicProps<{
  question: React.ReactNode
  options: QuickCheckOption[]
}>

/** One multiple-choice question with feedback per answer. Not graded. */
export function QuickCheck({ question, options, className, style }: QuickCheckProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const id = useId()
  const pickedOption = picked === null ? null : options[picked]

  return (
    <section
      aria-labelledby={`${id}-q`}
      className={cn('border-primary/30 bg-primary/5 rounded-xl border px-5 py-4', className)}
      style={style}
    >
      <p className="text-primary mb-1 text-xs font-semibold tracking-wider uppercase">
        Quick check
      </p>
      <p id={`${id}-q`} className="text-foreground mb-3 text-base font-medium">
        {question}
      </p>
      <div className="grid gap-2" role="group" aria-label="Answers">
        {options.map((option, index) => {
          const isPicked = picked === index
          return (
            <button
              key={index}
              type="button"
              aria-pressed={isPicked}
              onClick={() => setPicked(index)}
              className={cn(
                'border-border bg-background hover:bg-muted flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors',
                isPicked && option.correct && 'border-ml-regression-line bg-ml-regression-line/10',
                isPicked && !option.correct && 'border-ml-class-1 bg-ml-class-1/10',
              )}
            >
              <span className="text-muted-foreground font-mono text-xs/5">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="flex-1">{option.label}</span>
              {isPicked ? (
                option.correct ? (
                  <CheckIcon aria-hidden className="text-ml-regression-line size-4 shrink-0" />
                ) : (
                  <XIcon aria-hidden className="text-ml-class-1 size-4 shrink-0" />
                )
              ) : null}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        {pickedOption ? (
          <p className="text-foreground/85 mt-3 text-sm/relaxed">
            <strong>{pickedOption.correct ? 'Correct. ' : 'Not quite. '}</strong>
            {pickedOption.feedback}
          </p>
        ) : null}
      </div>
    </section>
  )
}
