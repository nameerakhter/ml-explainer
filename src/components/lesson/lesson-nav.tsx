import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'

import { useCurrentLesson } from './lesson-context'
import { LessonLink } from './lesson-link'

import { ALL_LESSONS, getAdjacentLessons, type Lesson } from '@/lib/curriculum'
import { cn, type WithBasicProps } from '@/lib/utils'

type LessonNavProps = WithBasicProps<{
  /** Default: the current lesson. */
  slug?: string
}>

/** Previous / next lesson cards in reading order. Shows the next planned lesson as "coming soon". */
export function LessonNav({
  slug: slugProp,
  className,
  style,
}: LessonNavProps) {
  const current = useCurrentLesson()
  const slug = slugProp ?? current?.lesson.slug
  if (!slug) return null

  const { prev, next } = getAdjacentLessons(slug)
  const index = ALL_LESSONS.findIndex((lesson) => lesson.slug === slug)
  const upcoming = next
    ? undefined
    : ALL_LESSONS.slice(index + 1).find((lesson) => lesson.status === 'planned')

  return (
    <nav
      aria-label="Lesson navigation"
      className={cn('grid gap-4 sm:grid-cols-2', className)}
      style={style}
    >
      {prev ? (
        <NavCard lesson={prev} direction="prev" />
      ) : (
        <div className="hidden sm:block" />
      )}
      {next ? (
        <NavCard lesson={next} direction="next" />
      ) : upcoming ? (
        <div className="flex flex-col gap-1 rounded-xl border border-dashed p-5 text-right">
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Coming soon
          </span>
          <span className="font-display text-lg font-extrabold text-muted-foreground">
            {upcoming.title}
          </span>
          <span className="text-sm text-muted-foreground">
            {upcoming.question}
          </span>
        </div>
      ) : null}
    </nav>
  )
}

function NavCard({
  lesson,
  direction,
}: {
  lesson: Lesson
  direction: 'prev' | 'next'
}) {
  const isNext = direction === 'next'
  return (
    <LessonLink
      slug={lesson.slug}
      className={cn(
        'group flex flex-col gap-1 rounded-xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent/40',
        isNext ? 'text-right sm:col-start-2' : null,
      )}
    >
      <span
        className={cn(
          'flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase',
          isNext ? 'justify-end' : null,
        )}
      >
        {isNext ? null : (
          <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
        )}
        {isNext ? 'Next lesson' : 'Previous lesson'}
        {isNext ? (
          <ArrowRightIcon
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        ) : null}
      </span>
      <span className="font-display text-lg font-extrabold group-hover:text-primary">
        {lesson.title}
      </span>
      <span className="text-sm text-muted-foreground">{lesson.question}</span>
    </LessonLink>
  )
}
