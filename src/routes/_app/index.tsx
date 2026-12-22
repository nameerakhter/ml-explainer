import { createFileRoute } from '@tanstack/react-router'
import { ArrowDownIcon, ArrowRightIcon } from 'lucide-react'

import GradientDescentTeaser from './-components/gradient-descent-teaser'
import BlockGroup, {
  LEFT_BLOCKS,
  RIGHT_BLOCKS,
  ROW_BLOCKS,
} from './-components/hero-blocks'
import HowItWorks from './-components/how-it-works'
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

const CTA =
  'h-auto min-h-12 rounded-xl px-6 py-2 text-center text-base font-semibold whitespace-normal focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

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

  const startLabel = continueLesson
    ? `Continue: ${continueLesson.title}`
    : reviewLesson
      ? `Review: ${reviewLesson.title}`
      : 'Start here'

  return (
    <div className="flex flex-col">
      <section
        className="overflow-x-clip border-b-2 bg-paper"
        onPointerMove={yawBlocks}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-10 text-center sm:px-6 md:py-16 xl:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Free · interactive · for total beginners
          </p>
          <h1 className="max-w-[14ch] font-display text-[clamp(2.5rem,8vw,6rem)] leading-[0.95]">
            Learn machine learning by{' '}
            <em className="text-primary not-italic">playing</em> with it.
          </h1>
          <p className="max-w-[52ch] text-lg/relaxed text-muted-foreground">
            Start from “what is machine learning?” and work up to neural
            networks. Drag, slide and break real models, one small idea at a
            time. High-school algebra is all you need.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pb-1">
            {target ? (
              <LessonLink
                slug={target.slug}
                className={cn(
                  buttonVariants({ size: 'lg' }),
                  CTA,
                  'pressable [a]:hover:bg-primary',
                )}
              >
                {startLabel}
                <ArrowRightIcon data-icon="inline-end" />
              </LessonLink>
            ) : null}
            <a
              href="#path"
              className={cn(
                buttonVariants({ size: 'lg', variant: 'outline' }),
                CTA,
                'pressable border-2 border-input bg-card [--edge:var(--input)]',
              )}
            >
              See the learning path
              <ArrowDownIcon data-icon="inline-end" />
            </a>
          </div>
          <p className="tabular text-sm text-muted-foreground">
            {ALL_LESSONS.length} lessons · {CURRICULUM.length} tracks
            {caughtUp ? ' · You’re caught up' : ''}
          </p>

          <BlockGroup
            blocks={ROW_BLOCKS}
            className="mt-4 [--s:48px] lg:hidden"
          />
          <div className="grid w-full items-end gap-4 lg:grid-cols-[1fr_minmax(0,36rem)_1fr]">
            <BlockGroup
              blocks={LEFT_BLOCKS}
              className="hidden justify-self-center pb-6 [--s:56px] lg:block xl:[--s:80px]"
            />
            <div className="min-w-0 text-left">
              <GradientDescentTeaser />
            </div>
            <BlockGroup
              blocks={RIGHT_BLOCKS}
              className="hidden justify-self-center pb-6 [--s:56px] lg:block xl:[--s:80px]"
            />
          </div>
        </div>
      </section>

      <HowItWorks />

      <section
        id="path"
        aria-labelledby="path-heading"
        className="scroll-mt-(--top-bar-height)"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 sm:px-6 xl:px-8">
          <div className="mx-auto flex max-w-2xl flex-col gap-3 text-center">
            <h2 id="path-heading" className="text-4xl">
              The learning path
            </h2>
            <p className="text-lg/relaxed text-muted-foreground">
              {CURRICULUM.length} tracks, in order. Each of the{' '}
              {ALL_LESSONS.length} lessons answers one question.
            </p>
          </div>
          <LearningPathMap />
        </div>
      </section>

      {target ? (
        <section className="bg-brand-2 text-ink">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-6">
            <h2 className="text-3xl md:text-4xl">
              Build your first model, one block at a time.
            </h2>
            <LessonLink
              slug={target.slug}
              className={cn(
                buttonVariants({ size: 'lg' }),
                CTA,
                'pressable bg-ink text-white [--edge:var(--primary)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-ink [a]:hover:bg-ink',
              )}
            >
              {startLabel}
              <ArrowRightIcon data-icon="inline-end" />
            </LessonLink>
          </div>
        </section>
      ) : null}
    </div>
  )
}

/** The pointer turns the hero blocks by up to 8 degrees. CSS ignores it for reduced motion. */
function yawBlocks(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const offset = event.clientX / window.innerWidth - 0.5
  event.currentTarget.style.setProperty('--yaw', `${offset * 16}deg`)
}
