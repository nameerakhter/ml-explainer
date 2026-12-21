import { CircleCheckIcon, TargetIcon } from 'lucide-react'

import { cn, type WithBasicProps } from '@/lib/utils'

type TryThisProps = WithBasicProps<
  React.PropsWithChildren<{
    /** `true` when the reader reached the goal. Derive it from widget state. */
    done: boolean
  }>
>

/** A goal for a widget, e.g. "Get the loss under 0.05". Ticks itself when `done`. */
export function TryThis({ done, children, className, style }: TryThisProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm/relaxed transition-colors',
        done
          ? 'border-success/40 bg-success/10'
          : 'border-dashed bg-background',
        className,
      )}
      style={style}
    >
      {done ? (
        <CircleCheckIcon
          className="mt-0.5 size-4 shrink-0 text-success"
          aria-hidden="true"
        />
      ) : (
        <TargetIcon
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      )}
      <p className="min-w-0 flex-1">
        <span className="font-semibold">{done ? 'Done! ' : 'Try this: '}</span>
        {children}
      </p>
      <span className="sr-only" aria-live="polite">
        {done ? 'Goal reached.' : ''}
      </span>
    </div>
  )
}
