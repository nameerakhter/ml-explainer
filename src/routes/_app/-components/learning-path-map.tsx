import { ArrowRightIcon, ClockIcon } from 'lucide-react'

import TrackTile from './track-tile'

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

type LearningPathMapProps = {
  /** The next lesson to do, marked on the map. */
  nextSlug?: string
}

/** Every track as a stop on a descending contour line, every lesson as a link. */
export default function LearningPathMap({ nextSlug }: LearningPathMapProps) {
  const progress = useProgress()

  return (
    <ol className="relative flex flex-col gap-14 pl-6 sm:pl-10">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-1.5 border-l-2 border-dashed border-input sm:left-3"
      />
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
            className="relative grid gap-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8 xl:grid-cols-[17.5rem_minmax(0,1fr)]"
          >
            <span
              aria-hidden="true"
              className="absolute top-2 -left-6 size-3.5 rounded-full border-2 border-primary bg-background sm:-left-8.25"
            />
            <TrackTile
              trackId={track.id}
              progress={live.length ? done / live.length : 0}
              className="w-full max-w-70 md:self-start"
            />
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="tabular text-sm text-primary">
                  Track {String(trackIndex + 1).padStart(2, '0')}
                </span>
                <h3
                  id={`track-${track.id}`}
                  className="font-display text-2xl/tight font-semibold"
                >
                  {track.title}
                </h3>
                <p className="max-w-[60ch] text-sm/relaxed text-muted-foreground">
                  {track.description}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="tabular">
                    {track.lessons.length} lessons
                  </span>
                  {live.length > 0 ? (
                    <span className="tabular">
                      · {done}/{live.length} done
                    </span>
                  ) : null}
                  {track.wave > 1 ? (
                    <Badge variant="outline">Later</Badge>
                  ) : null}
                </div>
              </div>

              <ol className="grid content-start gap-x-6 lg:grid-cols-2">
                {track.lessons.map((lesson) => (
                  <LessonNode
                    key={lesson.slug}
                    lesson={lesson}
                    isNext={lesson.slug === nextSlug}
                    status={getDisplayStatus(
                      lesson.status,
                      getLessonStatus(progress, lesson.slug),
                    )}
                  />
                ))}
              </ol>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function LessonNode({
  lesson,
  status,
  isNext,
}: {
  lesson: Lesson
  status: ReturnType<typeof getDisplayStatus>
  isNext: boolean
}) {
  const body = (
    <>
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full',
          isNext ? 'bg-brand-2 ring-4 ring-brand-2/35' : null,
        )}
      >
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
          {isNext ? (
            <span className="text-xs font-normal text-primary">Next up</span>
          ) : status === 'in-progress' || status === 'done' ? (
            <span className="text-xs font-normal text-muted-foreground">
              {LESSON_STATUS_LABELS[status]}
            </span>
          ) : null}
        </span>
        <span className="text-sm text-muted-foreground">{lesson.question}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 pt-0.5 text-xs whitespace-nowrap text-muted-foreground">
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
          className="group flex h-full items-start gap-3 rounded-lg py-3 pr-2 pl-1 transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {body}
        </LessonLink>
      ) : (
        <div
          className="flex items-start gap-3 py-3 pr-2 pl-1"
          aria-disabled="true"
        >
          {body}
        </div>
      )}
    </li>
  )
}
