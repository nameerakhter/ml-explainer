import { CircleCheckIcon, CircleHelpIcon, CircleXIcon } from 'lucide-react'
import { useId, useState } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

export type QuickCheckOption = {
  label: React.ReactNode
  correct?: boolean
  /** Why this answer is right or wrong. Shown when the reader picks it. */
  feedback: React.ReactNode
}

type QuickCheckProps = WithBasicProps<{
  question: React.ReactNode
  options: QuickCheckOption[]
}>

/** One multiple-choice question with feedback for each answer. Not graded; retry freely. */
export function QuickCheck({
  question,
  options,
  className,
  style,
}: QuickCheckProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const id = useId()
  const chosen = selected === null ? null : options[selected]

  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-xl border bg-card p-4 md:p-6',
        className,
      )}
      style={style}
    >
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
          <CircleHelpIcon className="size-3.5" aria-hidden="true" />
          Quick check
        </p>
        <p
          id={`${id}-question`}
          className="font-display text-lg/snug font-semibold"
        >
          {question}
        </p>
      </div>

      <fieldset
        aria-labelledby={`${id}-question`}
        className="flex min-w-0 flex-col gap-2"
      >
        {options.map((option, index) => {
          const isSelected = selected === index
          return (
            <label
              key={index}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-[0.95rem]/relaxed transition-colors hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                isSelected && option.correct
                  ? 'border-success bg-success/10 hover:bg-success/10'
                  : null,
                isSelected && !option.correct
                  ? 'border-destructive/60 bg-destructive/10 hover:bg-destructive/10'
                  : null,
              )}
            >
              <input
                type="radio"
                name={`${id}-answer`}
                value={index}
                checked={isSelected}
                onChange={() => setSelected(index)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="tabular mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs"
              >
                {isSelected ? (
                  option.correct ? (
                    <CircleCheckIcon className="size-5 text-success" />
                  ) : (
                    <CircleXIcon className="size-5 text-destructive" />
                  )
                ) : (
                  String.fromCharCode(65 + index)
                )}
              </span>
              <span className="min-w-0 flex-1">{option.label}</span>
            </label>
          )
        })}
      </fieldset>

      <div aria-live="polite">
        {chosen ? (
          <div
            className={cn(
              'rounded-lg px-4 py-3 text-[0.95rem]/relaxed',
              chosen.correct ? 'bg-success/10' : 'bg-muted',
            )}
          >
            <span
              className={cn(
                'font-semibold',
                chosen.correct ? 'text-success' : 'text-destructive',
              )}
            >
              {chosen.correct ? 'Correct. ' : 'Not quite. '}
            </span>
            {chosen.feedback}
            {chosen.correct ? null : (
              <span className="text-muted-foreground">
                {' '}
                Try another answer.
              </span>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
