import { Link } from '@tanstack/react-router'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

import { lessonPath } from './prose'

import { getLesson } from '@/lib/curriculum'
import { cn, type WithBasicProps } from '@/lib/utils'

type RecapProps = WithBasicProps<{
  /** "You can now…" items. */
  items: React.ReactNode[]
  /** Slug of the next lesson. Shown as a card. */
  next?: string
}>

/** End-of-lesson summary and a link to the next lesson. */
export function Recap({ items, next, className, style }: RecapProps) {
  const nextLesson = next ? getLesson(next) : undefined
  return (
    <div className={cn('space-y-6', className)} style={style}>
      <div className="border-primary/30 bg-primary/5 rounded-xl border px-5 py-4">
        <p className="text-foreground mb-3 font-semibold">You can now…</p>
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-2 text-sm/relaxed md:text-base/relaxed">
              <CheckCircle2 aria-hidden className="text-primary mt-1 size-4 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      {nextLesson ? (
        nextLesson.status === 'live' ? (
          <Link
            to={lessonPath(nextLesson.slug)}
            className="group border-border bg-card hover:border-primary/60 focus-visible:ring-ring/50 flex items-center justify-between gap-4 rounded-xl border px-5 py-4 outline-none focus-visible:ring-3"
          >
            <span>
              <span className="text-muted-foreground block text-xs font-semibold tracking-wider uppercase">
                Next lesson
              </span>
              <span className="text-foreground block font-semibold">{nextLesson.title}</span>
              <span className="text-muted-foreground block text-sm">{nextLesson.question}</span>
            </span>
            <ArrowRight aria-hidden className="text-primary size-5 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        ) : (
          <div className="border-border text-muted-foreground rounded-xl border border-dashed px-5 py-4 text-sm">
            <span className="block text-xs font-semibold tracking-wider uppercase">Coming next</span>
            <span className="text-foreground block font-semibold">{nextLesson.title}</span>
            {nextLesson.question}
          </div>
        )
      ) : null}
    </div>
  )
}
