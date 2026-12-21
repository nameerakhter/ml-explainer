import { ArrowRightIcon, ClockIcon } from 'lucide-react'

import {
  getDisplayStatus,
  LESSON_STATUS_LABELS,
  LessonLink,
  LessonStatusDot,
} from '@/components/lesson'
import { Badge } from '@/components/ui/badge'
import { CURRICULUM, type Lesson } from '@/lib/curriculum'
import { countCompleted, getLessonStatus, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

/** Every track as a numbered stop on a vertical route, every lesson as a node. */
export default function LearningPathMap() {
  const progress = useProgress()

  return (
    <ol className="flex flex-col gap-14">
      {CURRICULUM.map((track, trackIndex) => {
        const live = track.lessons.filter((lesson) => lesson.status === 'live')
        const done = countCompleted(
          progress,
          live.map((lesson) => lesson.slug),
        )
        return (
          <li
            key={track.id}
            aria-labelledby={`track-${track.id}`}
            className="grid gap-5 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[20rem_minmax(0,1fr)]"
          >
            <div className="flex flex-col gap-2 md:sticky md:top-[calc(var(--top-bar-height)+1.5rem)] md:self-start">
              <span className="tabular text-sm text-primary">
                Track {String(trackIndex + 1).padStart(2, '0')}
              </span>
              <h3
                id={`track-${track.id}`}
                className="font-display text-2xl/tight font-semibold"
              >
                {track.title}
              </h3>
              <p className="text-sm/relaxed text-muted-foreground">
                {track.description}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-muted-foreground">
                <span className="tabular">{track.lessons.length} lessons</span>
                {live.length > 0 ? (
                  <span className="tabular">
                    · {done}/{live.length} ready lessons done
                  </span>
                ) : null}
                {track.wave > 1 ? <Badge variant="outline">Later</Badge> : null}
              </div>
            </div>

            <ol className="relative flex flex-col">
              <span
                aria-hidden="true"
                className="absolute inset-y-4  left-[11px] w-0.5 rounded-full bg-border"
              />
              {track.lessons.map((lesson) => (
                <LessonNode
                  key={lesson.slug}
                  lesson={lesson}
                  status={getDisplayStatus(
                    lesson.status,
                    getLessonStatus(progress, lesson.slug),
                  )}
                />
              ))}
            </ol>
          </li>
        )
      })}
    </ol>
  )
}

function LessonNode({
  lesson,
  status,
}: {
  lesson: Lesson
  status: ReturnType<typeof getDisplayStatus>
}) {
  const body = (
    <>
      <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full bg-background">
        <LessonStatusDot status={status} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-baseline gap-x-2 font-medium">
          <span
            className={cn(
              status === 'coming-soon'
                ? 'text-muted-foreground'
                : 'group-hover:text-primary',
            )}
          >
            {lesson.title}
          </span>
          {status === 'in-progress' || status === 'done' ? (
            <span className="text-xs font-normal text-muted-foreground">
              {LESSON_STATUS_LABELS[status]}
            </span>
          ) : null}
        </span>
        <span className="text-sm text-muted-foreground">{lesson.question}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 pt-0.5 text-xs text-muted-foreground">
        {status === 'coming-soon' ? (
          'Coming soon'
        ) : (
          <>
            <ClockIcon className="size-3" aria-hidden="true" />
            <span className="tabular">{lesson.minutes}m</span>
            <ArrowRightIcon
              className="size-3.5 text-primary opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            />
          </>
        )}
      </span>
    </>
  )

  return (
    <li>
      {lesson.status === 'live' ? (
        <LessonLink
          slug={lesson.slug}
          className="group flex items-start gap-3 rounded-xl px-0 py-3 pr-2 transition-colors outline-none hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/50 sm:pr-3"
        >
          {body}
        </LessonLink>
      ) : (
        <div
          className="flex items-start gap-3 py-3 pr-2 sm:pr-3"
          aria-disabled="true"
        >
          {body}
        </div>
      )}
    </li>
  )
}
