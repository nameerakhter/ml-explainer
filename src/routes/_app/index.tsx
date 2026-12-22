import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BookOpenTextIcon,
  CircleHelpIcon,
  MousePointerClickIcon,
} from 'lucide-react'

import GradientDescentTeaser from './-components/gradient-descent-teaser'
import LearningPathMap from './-components/learning-path-map'
import StampFan from './-components/stamp-fan'

import { LessonLink } from '@/components/lesson'
import { buttonVariants } from '@/components/ui/button'
import { TrackStamp } from '@/components/ui/track-stamp'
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

const STEPS = [
  {
    icon: BookOpenTextIcon,
    title: 'Read',
    text: 'Short sections in plain words. Every new term has a definition one tap away.',
  },
  {
    icon: MousePointerClickIcon,
    title: 'Play',
    text: 'Drag points, turn knobs and press play. Each widget tells you in words what changed.',
  },
  {
    icon: CircleHelpIcon,
    title: 'Check',
    text: 'Small goals and quick questions show you what stuck. No scores, no sign-up.',
  },
] as const

const BUTTON =
  'h-12 max-w-full px-5 text-base focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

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
  const planned = ALL_LESSONS.length - liveLessons.length
  const hours = Math.round(
    ALL_LESSONS.reduce((total, lesson) => total + lesson.minutes, 0) / 60,
  )
  const startLabel = continueLesson
    ? `Continue: ${continueLesson.title}`
    : reviewLesson
      ? `Review: ${reviewLesson.title}`
      : 'Start here'
  const lastTrack = CURRICULUM[CURRICULUM.length - 1]

  const startButton = (className?: string) =>
    target ? (
      <LessonLink
        slug={target.slug}
        className={cn(buttonVariants({ size: 'lg' }), BUTTON, className)}
      >
        <span className="truncate">{startLabel}</span>
        <ArrowRightIcon data-icon="inline-end" />
      </LessonLink>
    ) : null

  return (
    <div className="flex flex-col">
      <section className="overflow-x-clip border-b">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 sm:px-6 md:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14 xl:px-8">
          <div className="flex min-w-0 flex-col items-start gap-5 md:gap-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              Free · interactive · for total beginners
            </p>
            <div className="relative isolate">
              <svg
                viewBox="0 0 600 60"
                preserveAspectRatio="none"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-12 w-full text-foreground/15"
              >
                <path d="M0 12q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0M0 30q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0M0 48q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" />
              </svg>
              <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.98]">
                Learn machine learning by{' '}
                <em className="text-primary not-italic underline decoration-brand-2 decoration-[0.1em] underline-offset-[0.12em]">
                  playing
                </em>{' '}
                with it.
              </h1>
            </div>
            <p className="max-w-[48ch] text-base/relaxed text-muted-foreground md:text-lg/relaxed">
              Start from “what is machine learning?” and work up to neural
              networks. Drag, slide and break real models, one small idea at a
              time. High-school algebra is all you need.
            </p>
            <div className="flex max-w-full flex-wrap items-center gap-3">
              {startButton()}
              <a
                href="#path"
                className={cn(
                  buttonVariants({ size: 'lg', variant: 'outline' }),
                  BUTTON,
                  'border-input bg-card',
                )}
              >
                See the learning path
                <ArrowDownIcon data-icon="inline-end" />
              </a>
            </div>
            <p className="tabular text-sm text-muted-foreground">
              {ALL_LESSONS.length} lessons · {CURRICULUM.length} tracks · about{' '}
              {hours} hours
              {planned > 0 ? ` · ${planned} more on the way` : ''}
              {caughtUp ? ' · You’re caught up' : ''}
            </p>
          </div>
          <div className="flex min-w-0 flex-col">
            <StampFan />
            <div className="relative z-10 -mt-10">
              <GradientDescentTeaser />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="border-b bg-paper">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 xl:px-8">
          <h2 id="how-heading" className="text-3xl">
            How every lesson works
          </h2>
          <div className="airmail rounded-lg p-2">
            <ol className="grid rounded-md bg-card max-md:divide-y md:grid-cols-3 md:divide-x">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex flex-col gap-3 p-5 md:p-7">
                  <div className="flex items-center gap-3">
                    <span className="tabular text-sm text-primary">
                      {index + 1}
                    </span>
                    <step.icon
                      className="size-5 text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="text-2xl">{step.title}</h3>
                  </div>
                  <p className="text-sm/relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section
        id="path"
        aria-labelledby="path-heading"
        className="scroll-mt-(--top-bar-height)"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 sm:px-6 xl:px-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 id="path-heading" className="text-4xl md:text-5xl">
              The learning path
            </h2>
            <p className="text-lg/relaxed text-muted-foreground">
              {CURRICULUM.length} tracks, in order. Each lesson answers one
              question. Finish a track to get its stamp postmarked.
            </p>
          </div>
          <LearningPathMap />
        </div>
      </section>

      <section
        aria-labelledby="closing-heading"
        className="bg-foreground text-background"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6 xl:px-8">
          <div className="flex max-w-full min-w-0 flex-col items-start gap-6">
            <h2 id="closing-heading" className="text-3xl md:text-4xl">
              Your first stamp is one lesson away.
            </h2>
            {startButton('focus-visible:outline-background')}
          </div>
          {lastTrack ? (
            <TrackStamp trackId={lastTrack.id} size="lg" tilted />
          ) : null}
        </div>
      </section>
    </div>
  )
}
