import { Link } from '@tanstack/react-router'
import { BookOpenIcon, HomeIcon } from 'lucide-react'

import {
  getDisplayStatus,
  LessonLink,
  LessonStatusDot,
} from '@/components/lesson'
import { Progress } from '@/components/ui/progress'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { TrackStamp } from '@/components/ui/track-stamp'
import { ALL_LESSONS, CURRICULUM } from '@/lib/curriculum'
import { countCompleted, getLessonStatus, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

type CurriculumSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentSlug?: string
}

/** Left drawer with every track and lesson, plus status dots. */
export default function CurriculumSheet({
  open,
  onOpenChange,
  currentSlug,
}: CurriculumSheetProps) {
  const progress = useProgress()
  const live = ALL_LESSONS.filter((lesson) => lesson.status === 'live')
  const done = countCompleted(
    progress,
    live.map((lesson) => lesson.slug),
  )
  const close = () => onOpenChange(false)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[min(92vw,24rem)] gap-0 p-0 sm:max-w-none *:data-[slot=sheet-close]:text-background"
      >
        <SheetHeader className="gap-3 bg-foreground p-5 text-background">
          <SheetTitle className="font-display text-2xl font-extrabold text-background">
            The learning path
          </SheetTitle>
          <SheetDescription className="text-background/80">
            {ALL_LESSONS.length} lessons in {CURRICULUM.length} tracks.{' '}
            {live.length} are ready now.
          </SheetDescription>
          <div className="flex flex-col gap-1.5">
            <Progress
              value={live.length ? (done / live.length) * 100 : 0}
              aria-label="Lessons completed"
              className="bg-background/25 *:data-[slot=progress-indicator]:bg-background"
            />
            <p className="text-xs text-background/80">
              {done} of {live.length} ready lessons done
            </p>
          </div>
          <div className="flex gap-4 text-sm">
            <Link
              to="/"
              onClick={close}
              className="flex min-h-11 items-center gap-1.5 hover:underline"
            >
              <HomeIcon className="size-4" aria-hidden="true" />
              Home
            </Link>
            <Link
              to="/glossary"
              onClick={close}
              className="flex min-h-11 items-center gap-1.5 hover:underline"
            >
              <BookOpenIcon className="size-4" aria-hidden="true" />
              Glossary
            </Link>
          </div>
        </SheetHeader>

        <nav
          aria-label="All lessons"
          className="flex-1 overflow-y-auto p-3 pb-8"
        >
          <ol className="flex flex-col gap-5">
            {CURRICULUM.map((track, trackIndex) => (
              <li key={track.id} className="flex flex-col gap-1">
                <p className="flex items-center gap-3 px-2 pt-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  <TrackStamp trackId={track.id} size="sm" />
                  <span className="tabular">
                    {String(trackIndex + 1).padStart(2, '0')}
                  </span>
                  <span>{track.title}</span>
                </p>
                <ol className="flex flex-col">
                  {track.lessons.map((lesson) => {
                    const status = getDisplayStatus(
                      lesson.status,
                      getLessonStatus(progress, lesson.slug),
                    )
                    const isCurrent = lesson.slug === currentSlug
                    const content = (
                      <>
                        <LessonStatusDot status={status} className="mt-1.5" />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate">{lesson.title}</span>
                          {status === 'coming-soon' ? (
                            <span className="text-xs text-muted-foreground">
                              Coming soon
                            </span>
                          ) : null}
                        </span>
                        <span className="tabular pt-0.5 text-xs text-muted-foreground">
                          {lesson.minutes}m
                        </span>
                      </>
                    )
                    return (
                      <li key={lesson.slug}>
                        {lesson.status === 'live' ? (
                          <LessonLink
                            slug={lesson.slug}
                            onClick={close}
                            aria-current={isCurrent ? 'page' : undefined}
                            className={cn(
                              'flex min-h-11 items-start gap-3 rounded-sm border-l-3 border-transparent p-2 py-3 text-sm transition-colors hover:bg-muted',
                              isCurrent
                                ? 'border-primary bg-accent font-medium text-accent-foreground hover:bg-accent'
                                : null,
                            )}
                          >
                            {content}
                          </LessonLink>
                        ) : (
                          <div className="flex items-start gap-3 p-2  text-sm text-muted-foreground">
                            {content}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </li>
            ))}
          </ol>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
