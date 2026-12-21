import { createFileRoute } from '@tanstack/react-router'

import { LessonLink } from '@/components/lesson'
import { getLesson } from '@/lib/curriculum'
import { GLOSSARY_ENTRIES } from '@/lib/glossary'

export const Route = createFileRoute('/_app/glossary/')({
  head: () => ({ meta: [{ title: 'Glossary — ML Explainer' }] }),
  component: GlossaryPage,
})

function GlossaryPage() {
  const letters = [
    ...new Set(GLOSSARY_ENTRIES.map((entry) => entry.term[0].toUpperCase())),
  ]

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 md:py-16">
      <header className="flex flex-col gap-3">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Reference
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Glossary
        </h1>
        <p className="max-w-[60ch] text-lg/relaxed text-muted-foreground">
          Every key term from the lessons, in plain words. Tap a term inside a
          lesson to see its definition without leaving the page.
        </p>
        <nav aria-label="Jump to letter" className="flex flex-wrap gap-1 pt-2">
          {letters.map((letter) => (
            <a
              key={letter}
              href={`#letter-${letter}`}
              className="tabular flex size-8 items-center justify-center rounded-md border text-sm hover:bg-muted"
            >
              {letter}
            </a>
          ))}
        </nav>
      </header>

      <dl className="flex flex-col divide-y">
        {GLOSSARY_ENTRIES.map((entry, index) => {
          const letter = entry.term[0].toUpperCase()
          const firstOfLetter =
            index === 0 ||
            GLOSSARY_ENTRIES[index - 1].term[0].toUpperCase() !== letter
          const lesson = entry.lesson ? getLesson(entry.lesson) : undefined
          return (
            <div
              key={entry.id}
              id={entry.id}
              className="grid scroll-mt-24 gap-1 py-5 target:bg-accent/40 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6"
            >
              <dt
                className="font-display text-lg font-semibold"
                id={firstOfLetter ? `letter-${letter}` : undefined}
              >
                {entry.term}
              </dt>
              <dd className="flex flex-col gap-1.5">
                <p className="leading-relaxed">{entry.definition}</p>
                {lesson ? (
                  lesson.status === 'live' ? (
                    <LessonLink
                      slug={lesson.slug}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Lesson: {lesson.title}
                    </LessonLink>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      Lesson coming soon: {lesson.title}
                    </span>
                  )
                ) : null}
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
