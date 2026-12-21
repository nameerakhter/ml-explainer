import { Link } from '@tanstack/react-router'
import { BookOpenIcon } from 'lucide-react'

import { LessonLink } from './lesson-link'

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { getLesson } from '@/lib/curriculum'
import { getGlossaryEntry, type GlossaryId } from '@/lib/glossary'

type KeyTermProps = React.PropsWithChildren<{
  /** Glossary id from `src/lib/glossary.ts`. Typos fail the typecheck. */
  id: GlossaryId
}>

/** Inline term with a tap/click/Enter definition from the glossary. */
export function KeyTerm({ id, children }: KeyTermProps) {
  const entry = getGlossaryEntry(id)
  const lesson = entry.lesson ? getLesson(entry.lesson) : undefined

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="cursor-help rounded-sm font-medium text-foreground underline decoration-primary/60 decoration-dotted decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {children ?? entry.term}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="flex w-80 flex-col gap-2 text-sm"
        align="start"
      >
        <p className="font-display text-base font-semibold">{entry.term}</p>
        <p className="leading-relaxed text-muted-foreground">
          {entry.definition}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
          {lesson && lesson.status === 'live' ? (
            <LessonLink
              slug={lesson.slug}
              className="font-medium text-primary hover:underline"
            >
              Learn more: {lesson.title}
            </LessonLink>
          ) : lesson ? (
            <span className="text-muted-foreground">
              Lesson coming soon: {lesson.title}
            </span>
          ) : null}
          <Link
            to="/glossary"
            hash={id}
            className="ml-auto flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <BookOpenIcon className="size-3" aria-hidden="true" />
            Glossary
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  )
}
