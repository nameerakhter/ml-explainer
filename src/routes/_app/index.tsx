import { createFileRoute } from '@tanstack/react-router'
import { ArrowDownIcon, ArrowRightIcon, FlagIcon } from 'lucide-react'

import GradientDescentTeaser from './-components/gradient-descent-teaser'
import HowLessonsWork from './-components/how-lessons-work'
import LearningPathMap from './-components/learning-path-map'
import Terrain from './-components/terrain'

import { LessonLink } from '@/components/lesson'
import { buttonVariants } from '@/components/ui/button'
import { ALL_LESSONS, CURRICULUM } from '@/lib/curriculum'
import { getContinueLesson, getLessonStatus, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_app/')({
  head: () => ({
    meta: [
      { title: 'ML Explainer — learn machine learning by playing with it' },
    ],
  }),
  component: HomePage,
})

function HomePage() {
  const progress = useProgress()
  const continueLesson = getContinueLesson(progress)
  const liveLessons = ALL_LESSONS.filter((lesson) => lesson.status === 'live')
  const touched = Object.keys(progress.lessons).length > 0
  const caughtUp =
    touched &&
    !continueLesson &&
    liveLessons.every(
      (lesson) => getLessonStatus(progress, lesson.slug) === 'done',
    )
  // Caught up: offer a review of the lesson read last, else the newest live one.
  const reviewLesson = caughtUp
    ? (liveLessons.find((lesson) => lesson.slug === progress.lastVisited) ??
      liveLessons[liveLessons.length - 1])
    : undefined
  const target = continueLesson ?? reviewLesson ?? liveLessons[0]
  const totalMinutes = ALL_LESSONS.reduce((sum, l) => sum + l.minutes, 0)
  const startButton = target ? (
    <LessonLink
      slug={target.slug}
      className={cn(
        buttonVariants({ size: 'lg' }),
        'h-auto min-h-11 max-w-full px-5 py-2 text-base whitespace-normal',
      )}
    >
      {continueLesson
        ? `Continue: ${continueLesson.title}`
        : reviewLesson
          ? `Review: ${reviewLesson.title}`
          : 'Start here'}
      <ArrowRightIcon data-icon="inline-end" />
    </LessonLink>
  ) : null

  return (
    <div className="flex flex-col">
      <section className="relative flex flex-col overflow-x-clip lg:min-h-[640px]">
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:pointer-events-none lg:py-20 xl:px-8">
          <div className="flex flex-col items-start gap-6 lg:pointer-events-auto lg:max-w-136">
            <p className="tabular text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              Free · interactive · for total beginners
            </p>
            <h1 className="font-display text-4xl leading-[1.08] sm:text-[clamp(2.25rem,5.6vw,4.75rem)]">
              Learn machine learning by playing with it.
            </h1>
            <p className="max-w-[48ch] text-lg/relaxed text-muted-foreground">
              Start from “what is machine learning?” and work up to neural
              networks. Drag, slide and break real models, one small idea at a
              time. High-school algebra is all you need.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {startButton}
              <a
                href="#path"
                className={cn(
                  buttonVariants({ size: 'lg', variant: 'outline' }),
                  'h-11 px-5 text-base',
                )}
              >
                See the learning path
                <ArrowDownIcon data-icon="inline-end" />
              </a>
            </div>
            <p className="tabular text-sm text-muted-foreground">
              {ALL_LESSONS.length} lessons · {CURRICULUM.length} tracks ·{' '}
              {totalMinutes} min
              {caughtUp ? ' · You’re caught up' : ''}
            </p>
          </div>
        </div>
        <Terrain className="h-64 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[68%]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[52%] bg-linear-to-r from-background from-65% to-transparent lg:block"
        />
      </section>

      <section aria-labelledby="try-heading" className="relative z-10 border-b">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-14 lg:py-0 lg:pb-14 xl:px-8">
          <div className="flex flex-col gap-3 lg:pt-10">
            <h2 id="try-heading" className="font-display text-3xl">
              The same idea in 2D
            </h2>
            <p className="max-w-[40ch] text-muted-foreground">
              The height of the hill is the loss: how wrong the model is.
              Training moves the ball downhill, one small step at a time.
            </p>
          </div>
          <div className="min-w-0 lg:-mt-12">
            <GradientDescentTeaser />
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="border-b">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 xl:px-8">
          <h2 id="how-heading" className="font-display text-3xl">
            How every lesson works
          </h2>
          <HowLessonsWork />
        </div>
      </section>

      <section
        id="path"
        aria-labelledby="path-heading"
        className="scroll-mt-(--top-bar-height)"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 sm:px-6 xl:px-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 id="path-heading" className="font-display text-3xl sm:text-4xl">
              The learning path
            </h2>
            <p className="text-lg/relaxed text-muted-foreground">
              {CURRICULUM.length} tracks, in order, from the first hill to the
              lowest valley. Each lesson answers one question.
            </p>
          </div>
          <LearningPathMap nextSlug={caughtUp ? undefined : target?.slug} />
          <div className="flex flex-col items-start gap-4 pl-6 sm:pl-10">
            <FlagIcon className="size-10 text-brand-3" aria-hidden="true" />
            <h2 className="font-display text-2xl">Ready to roll downhill?</h2>
            {startButton}
          </div>
        </div>
      </section>
    </div>
  )
}
