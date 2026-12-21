import { CheckIcon, XIcon } from 'lucide-react'
import { useId, useState } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

export type QuickCheckOption = {
  label: React.ReactNode
  correct?: boolean
  /** Why this answer is right or wrong. */
  explanation: React.ReactNode
}

type QuickCheckProps = WithBasicProps<{
  question: React.ReactNode
  options: QuickCheckOption[]
}>

/** One multiple-choice question with feedback for every answer. Not graded. */
export default function QuickCheck({ question, options, className, style }: QuickCheckProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const id = useId()

  return (
    <fieldset className={cn('rounded-xl border p-4  md:px-5', className)} style={style}>
      <legend className="text-muted-foreground px-1 text-xs font-semibold tracking-wider uppercase">
        Quick check
      </legend>
      <p className="text-foreground mb-3 text-base font-medium">{question}</p>
      <div className="grid gap-2">
        {options.map((option, index) => {
          const isPicked = picked === index
          return (
            <label
              key={index}
              className={cn(
                'hover:bg-muted/60 flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2 text-sm transition-colors',
                isPicked && option.correct && 'border-primary bg-primary/5',
                isPicked && !option.correct && 'border-destructive/60 bg-destructive/5',
              )}
            >
              <input
                type="radio"
                name={id}
                className="accent-primary mt-1"
                checked={isPicked}
                onChange={() => setPicked(index)}
              />
              <span>{option.label}</span>
            </label>
          )
        })}
      </div>
      {picked !== null ? (
        <div
          role="status"
          className={cn(
            'mt-3 flex items-start gap-2 rounded-lg px-3 py-2 text-sm',
            options[picked].correct ? 'bg-primary/10' : 'bg-destructive/10',
          )}
        >
          {options[picked].correct ? (
            <CheckIcon aria-hidden className="text-primary mt-0.5 size-4 shrink-0" />
          ) : (
            <XIcon aria-hidden className="text-destructive mt-0.5 size-4 shrink-0" />
          )}
          <div>
            <span className="font-semibold">{options[picked].correct ? 'Yes. ' : 'Not quite. '}</span>
            {options[picked].explanation}
          </div>
        </div>
      ) : null}
    </fieldset>
  )
}
