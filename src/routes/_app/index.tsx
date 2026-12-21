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
  const liveCount = liveLessons.length

  return (
    <div className="flex flex-col">
      <section className="border-b bg-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14 xl:px-8">
          <div className="flex flex-col gap-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              Free · interactive · for total beginners
            </p>
            <h1 className="font-display text-[2.75rem] leading-[1.02] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              Learn machine learning by{' '}
              <em className="text-primary">playing</em> with it.
            </h1>
            <p className="max-w-[48ch] text-lg/relaxed text-muted-foreground">
              Start from “what is machine learning?” and work up to neural
              networks. Drag, slide and break real models, one small idea at a
              time. High-school algebra is all you need.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {target ? (
                <LessonLink
                  slug={target.slug}
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    'h-11 px-5 text-base',
                  )}
                >
                  {continueLesson
                    ? `Continue: ${continueLesson.title}`
                    : reviewLesson
                      ? `Review: ${reviewLesson.title}`
                      : 'Start here'}
                  <ArrowRightIcon data-icon="inline-end" />
                </LessonLink>
              ) : null}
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
              {liveCount} ready now
              {caughtUp ? ' · You’re caught up' : ''}
            </p>
          </div>
          <GradientDescentTeaser />
        </div>
      </section>

      <section aria-labelledby="how-heading" className="border-b">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 xl:px-8">
          <h2
            id="how-heading"
            className="font-display text-3xl font-semibold tracking-tight"
          >
            How every lesson works
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-3 rounded-xl border bg-card p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="tabular flex size-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                    {index + 1}
                  </span>
                  <step.icon
                    className="size-5 text-primary"
                    aria-hidden="true"
                  />
                  <span className="font-display text-xl font-semibold">
                    {step.title}
                  </span>
                </div>
                <p className="text-sm/relaxed text-muted-foreground">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="path"
        aria-labelledby="path-heading"
        className="scroll-mt-(--top-bar-height)"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 sm:px-6 xl:px-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2
              id="path-heading"
              className="font-display text-4xl font-semibold tracking-tight"
            >
              The learning path
            </h2>
            <p className="text-lg/relaxed text-muted-foreground">
              Seven tracks, in order. Each lesson answers one question. Lessons
              marked “coming soon” are being written now.
            </p>
          </div>
          <LearningPathMap />
        </div>
      </section>
    </div>
  )
}
