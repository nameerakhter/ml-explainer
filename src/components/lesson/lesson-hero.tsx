import { CheckCircle2Icon, ClockIcon } from 'lucide-react'

import { LessonLink } from './lesson-link'

import { Badge } from '@/components/ui/badge'
import { TrackStamp } from '@/components/ui/track-stamp'
import { getLesson, type Lesson, type Track } from '@/lib/curriculum'
import { useLessonProgress } from '@/lib/progress'
import { cn, type WithBasicProps } from '@/lib/utils'

type LessonHeroProps = WithBasicProps<{
  lesson: Lesson
  track: Track
  /** Optional lead paragraph under the question. */
  intro?: React.ReactNode
}>

/** Track eyebrow · serif title · question subtitle · minutes · prerequisites. */
export function LessonHero({
  lesson,
  track,
  intro,
  className,
  style,
}: LessonHeroProps) {
  const status = useLessonProgress(lesson.slug)
  const position =
    track.lessons.findIndex((item) => item.slug === lesson.slug) + 1

  return (
    <header className={cn('border-b bg-paper', className)} style={style}>
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-12 sm:px-6 md:py-20 xl:grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-14 xl:px-8">
        <div className="hidden xl:block" />
        <TrackStamp
          trackId={track.id}
          size="md"
          className="absolute top-12 right-6 max-lg:hidden xl:right-8"
        />
        <div className="flex max-w-216 flex-col gap-5 lg:pr-40">
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            {track.title}
            {position > 0 ? (
              <span className="text-muted-foreground">
                {' '}
                · Lesson {position} of {track.lessons.length}
              </span>
            ) : null}
          </p>
          <h1 className="font-display text-4xl leading-[1.05] font-extrabold sm:text-5xl md:text-6xl">
            {lesson.title}
          </h1>
          <p className="max-w-[40ch] font-display text-xl/snug font-medium text-muted-foreground md:text-2xl/snug">
            {lesson.question}
          </p>
          {intro ? (
            <p className="max-w-[60ch] text-lg/relaxed text-foreground/85">
              {intro}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ClockIcon className="size-4" aria-hidden="true" />
              {lesson.minutes} min
            </span>
            {status === 'done' ? (
              <span className="flex items-center gap-1.5 text-success">
                <CheckCircle2Icon className="size-4" aria-hidden="true" />
                Completed
              </span>
            ) : null}
            {lesson.prerequisites.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span>Before this:</span>
                {lesson.prerequisites.map((slug) => (
                  <PrerequisiteChip key={slug} slug={slug} />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}

function PrerequisiteChip({ slug }: { slug: string }) {
  const lesson = getLesson(slug)
  if (!lesson) return null

  if (lesson.status !== 'live') {
    return (
      <Badge
        variant="outline"
        className="h-6 text-muted-foreground"
        title="Coming soon"
      >
        {lesson.title}
        <span className="sr-only"> (coming soon)</span>
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className="h-6 hover:bg-muted" asChild>
      <LessonLink slug={lesson.slug}>{lesson.title}</LessonLink>
    </Badge>
  )
}
