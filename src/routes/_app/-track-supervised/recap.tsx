import { Link } from '@tanstack/react-router'
import { ArrowRightIcon, CheckIcon } from 'lucide-react'

import { lessonPath } from './lesson-link'

import { getLesson } from '@/lib/curriculum'
import { cn, type WithBasicProps } from '@/lib/utils'

type RecapProps = WithBasicProps<{
  items: React.ReactNode[]
  /** Slug of the next lesson. Shown as a link when that lesson is live. */
  nextSlug?: string
}>

/** "You can now…" list at the end of a lesson, plus the next lesson. */
export function Recap({ items, nextSlug, className, style }: RecapProps) {
  const next = nextSlug ? getLesson(nextSlug) : undefined

  return (
    <section
      className={cn('border-border bg-card rounded-xl border p-5 ', className)}
      style={style}
    >
      <p className="text-foreground mb-3 text-lg font-semibold">You can now…</p>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2 text-sm/relaxed md:text-base/relaxed">
            <CheckIcon aria-hidden className="text-ml-regression-line mt-1 size-4 shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {next ? (
        <div className="border-border mt-5 border-t pt-4">
          <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
            Next lesson
          </p>
          {next.status === 'live' ? (
            <Link
              to={lessonPath(next.slug)}
              className="text-primary mt-1 inline-flex items-center gap-1 font-semibold hover:underline"
            >
              {next.title}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          ) : (
            <p className="text-foreground mt-1 font-semibold">
              {next.title} <span className="text-muted-foreground text-sm font-normal">(coming soon)</span>
            </p>
          )}
          <p className="text-muted-foreground text-sm">{next.question}</p>
        </div>
      ) : null}
    </section>
  )
}
