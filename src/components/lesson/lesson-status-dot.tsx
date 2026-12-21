import type { LessonStatus } from '@/lib/curriculum'
import { type LessonProgressStatus } from '@/lib/progress'
import { cn, type WithBasicProps } from '@/lib/utils'

export type LessonDisplayStatus = LessonProgressStatus | 'coming-soon'

type LessonStatusDotProps = WithBasicProps<{
  status: LessonDisplayStatus
}>

const LABELS: Record<LessonDisplayStatus, string> = {
  done: 'Done',
  'in-progress': 'In progress',
  'not-started': 'Not started',
  'coming-soon': 'Coming soon',
}

/** Status marker for a lesson. Shape and fill differ, so color is not the only signal. */
export function LessonStatusDot({
  status,
  className,
  style,
}: LessonStatusDotProps) {
  return (
    <span
      role="img"
      aria-label={LABELS[status]}
      title={LABELS[status]}
      className={cn(
        'relative inline-flex size-3 shrink-0 items-center justify-center rounded-full border-2',
        status === 'done' ? 'border-success bg-success' : null,
        status === 'in-progress' ? 'border-primary bg-background' : null,
        status === 'not-started'
          ? 'border-muted-foreground/50 bg-background'
          : null,
        status === 'coming-soon'
          ? 'border-dashed border-muted-foreground/40 bg-transparent'
          : null,
        className,
      )}
      style={style}
    >
      {status === 'in-progress' ? (
        <span className="size-1 rounded-full bg-primary" />
      ) : null}
      {status === 'done' ? (
        <svg
          viewBox="0 0 8 8"
          className="size-2 text-background"
          aria-hidden="true"
        >
          <path
            d="M1.5 4.2 3.2 5.8 6.5 2.3"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </svg>
      ) : null}
    </span>
  )
}

export function getDisplayStatus(
  lessonStatus: LessonStatus,
  progress: LessonProgressStatus,
): LessonDisplayStatus {
  return lessonStatus === 'planned' ? 'coming-soon' : progress
}

export { LABELS as LESSON_STATUS_LABELS }
