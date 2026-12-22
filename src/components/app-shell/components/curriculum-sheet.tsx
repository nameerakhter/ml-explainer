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
import { toneStyle, trackTone } from '@/components/ui/track-tone'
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
        className="w-[min(92vw,24rem)] gap-0 p-0 sm:max-w-none"
      >
        <SheetHeader className="gap-3 border-b-2 bg-paper p-5">
          <SheetTitle className="font-display text-2xl font-black">
            The learning path
          </SheetTitle>
          <SheetDescription>
            {ALL_LESSONS.length} lessons in {CURRICULUM.length} tracks.{' '}
            {live.length} are ready now.
          </SheetDescription>
          <div className="flex flex-col gap-1.5">
            <Progress
              value={live.length ? (done / live.length) * 100 : 0}
              aria-label="Lessons completed"
            />
            <p className="text-xs text-muted-foreground">
              {done} of {live.length} ready lessons done
            </p>
          </div>
          <div className="flex gap-4 text-sm">
            <Link
              to="/"
              onClick={close}
              className="flex min-h-11 items-center gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <HomeIcon className="size-4" aria-hidden="true" />
              Home
            </Link>
            <Link
              to="/glossary"
              onClick={close}
              className="flex min-h-11 items-center gap-1.5 text-muted-foreground hover:text-foreground"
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
                <p className="flex items-center gap-2 px-2 pt-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  <span
                    style={toneStyle(trackTone(track.id))}
                    className="tabular flex size-7 shrink-0 items-center justify-center rounded-[4px] border-2 border-b-4 border-(--c) bg-[color-mix(in_oklab,var(--c)_25%,var(--card))] text-foreground"
                  >
                    {trackIndex + 1}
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
                              'flex min-h-11 items-start gap-3 rounded-full px-3 py-2 text-sm transition-colors hover:bg-muted',
                              isCurrent
                                ? 'bg-accent font-medium text-accent-foreground hover:bg-accent'
                                : null,
                            )}
                          >
                            {content}
                          </LessonLink>
                        ) : (
                          <div className="flex items-start gap-3 px-3 py-2 text-sm text-muted-foreground">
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
