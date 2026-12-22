import { ArrowRightIcon, ClockIcon } from 'lucide-react'

import TrackStructure from './track-structure'

import {
  getDisplayStatus,
  LESSON_STATUS_LABELS,
  LessonLink,
  LessonStatusDot,
} from '@/components/lesson'
import { Badge } from '@/components/ui/badge'
import { toneStyle, trackTone } from '@/components/ui/track-tone'
import { CURRICULUM, type Lesson } from '@/lib/curriculum'
import { countCompleted, getLessonStatus, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

/** A shelf of track cards: block structure on top, lesson list below. */
export default function LearningPathMap() {
  const progress = useProgress()

  return (
    <ol className="grid gap-6 lg:grid-cols-2">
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
            style={toneStyle(trackTone(track.id))}
            className={cn(
              'flex min-w-0 flex-col gap-4 rounded-xl border-2 border-b-6 border-b-(--c) bg-card p-4 sm:p-6 motion-safe:transition-transform motion-safe:hover:-translate-y-1',
              trackIndex === 0 ? 'lg:col-span-2' : null,
            )}
          >
            <TrackStructure trackId={track.id} />
            <div className="flex flex-col gap-2">
              <span className="tabular text-sm text-primary">
                Track {String(trackIndex + 1).padStart(2, '0')}
              </span>
              <h3
                id={`track-${track.id}`}
                className="text-2xl/tight font-extrabold"
              >
                {track.title}
              </h3>
              <p className="text-sm/relaxed text-muted-foreground">
                {track.description}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="tabular">{track.lessons.length} lessons</span>
                {live.length > 0 ? (
                  <span className="tabular">
                    · {done}/{live.length} done
                  </span>
                ) : (
                  <Badge variant="outline">Later</Badge>
                )}
              </div>
              <div aria-hidden="true" className="flex flex-wrap gap-1.5 pt-1">
                {track.lessons.map((lesson) => (
                  <span
                    key={lesson.slug}
                    className={cn(
                      'size-4 rounded-[3px] border-2 border-(--c)',
                      getLessonStatus(progress, lesson.slug) === 'done'
                        ? 'bg-(--c) motion-safe:animate-[block-done_240ms_ease-out]'
                        : null,
                    )}
                  />
                ))}
              </div>
            </div>

            <ol
              className={cn(
                'flex flex-col border-t pt-2',
                trackIndex === 0 ? 'lg:grid lg:grid-cols-2 lg:gap-x-6' : null,
              )}
            >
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
          className="group flex min-h-11 items-start gap-3 rounded-lg py-2.5 pr-2 transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {body}
        </LessonLink>
      ) : (
        <div
          className="flex items-start gap-3 py-2.5 pr-2"
          aria-disabled="true"
        >
          {body}
        </div>
      )}
    </li>
  )
}
