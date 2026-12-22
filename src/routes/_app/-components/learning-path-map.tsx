import { ArrowRightIcon, ClockIcon } from 'lucide-react'

import {
  getDisplayStatus,
  LESSON_STATUS_LABELS,
  LessonLink,
  LessonStatusDot,
} from '@/components/lesson'
import { Badge } from '@/components/ui/badge'
import { TrackStamp } from '@/components/ui/track-stamp'
import { CURRICULUM, type Lesson } from '@/lib/curriculum'
import { countCompleted, getLessonStatus, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

import './route-line.css'

/** The album: one page per track with its stamp, and every lesson in a list. */
export default function LearningPathMap() {
  const progress = useProgress()

  return (
    <ol className="flex flex-col">
      {CURRICULUM.map((track, trackIndex) => {
        const live = track.lessons.filter((lesson) => lesson.status === 'live')
        const done = countCompleted(
          progress,
          live.map((lesson) => lesson.slug),
        )
        const last = trackIndex === CURRICULUM.length - 1
        return (
          <li key={track.id} aria-labelledby={`track-${track.id}`}>
            <div className="grid gap-5 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[20rem_minmax(0,1fr)]">
              <div className="flex flex-col items-start gap-3 md:sticky md:top-[calc(var(--top-bar-height)+1.5rem)] md:self-start">
                <TrackStamp
                  trackId={track.id}
                  size="album"
                  tilted
                  postmarked={live.length > 0 && done === live.length}
                  className="md:mb-3"
                />
                <p className="tabular text-sm text-muted-foreground">
                  <span className="sr-only">Track {trackIndex + 1}. </span>
                  {done}/{live.length} done
                  {track.wave > 1 ? (
                    <Badge variant="outline" className="ml-2">
                      Later
                    </Badge>
                  ) : null}
                </p>
                <h3
                  id={`track-${track.id}`}
                  className="text-2xl/tight md:text-3xl/tight"
                >
                  {track.title}
                </h3>
                <p className="text-sm/relaxed text-muted-foreground">
                  {track.description}
                </p>
              </div>

              <ol className="flex flex-col divide-y self-start rounded-lg border bg-card px-2 sm:px-3">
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
            </div>
            {last ? <div className="h-4" /> : <RouteLine index={trackIndex} />}
          </li>
        )
      })}
    </ol>
  )
}

/** Dashed route from one stamp to the next. A solid mask path reveals it. */
function RouteLine({ index }: { index: number }) {
  const id = `route-${index}`
  const path = 'M50 0C90 25 10 55 50 80'
  return (
    <svg
      viewBox="0 0 100 80"
      aria-hidden="true"
      fill="none"
      className="mx-auto my-2 h-20 w-25 text-muted-foreground md:mx-0 md:ml-16"
    >
      <mask
        id={id}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="100"
        height="80"
      >
        <path
          d={path}
          pathLength={1}
          stroke="#fff"
          strokeWidth="8"
          className="route-line-draw"
        />
      </mask>
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="3"
        strokeDasharray="6 7"
        strokeLinecap="round"
        mask={`url(#${id})`}
      />
    </svg>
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
      <span className="flex size-6 shrink-0 items-center justify-center">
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
          className="group flex min-h-11 items-start gap-2 rounded-md py-3 pr-1 transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-3 sm:pr-2"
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
