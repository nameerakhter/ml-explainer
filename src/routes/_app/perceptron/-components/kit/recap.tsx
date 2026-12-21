import { Link, type LinkProps } from '@tanstack/react-router'
import { ArrowRightIcon, CheckIcon } from 'lucide-react'

import { getLesson } from '@/lib/curriculum'
import { cn, type WithBasicProps } from '@/lib/utils'

type RecapProps = WithBasicProps<{
  items: React.ReactNode[]
  /** Slug of the next lesson. */
  next?: string
}>

/** "You can now…" list and a link to the next lesson. */
export default function Recap({ items, next, className, style }: RecapProps) {
  const nextLesson = next ? getLesson(next) : undefined
  return (
    <div className={cn('bg-primary/5 border-primary/30 rounded-xl border p-5 ', className)} style={style}>
      <p className="text-foreground mb-3 text-lg font-semibold">You can now…</p>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2 text-base">
            <CheckIcon aria-hidden className="text-primary mt-1 size-4 shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {nextLesson ? (
        <Link
          to={`/${nextLesson.slug}` as LinkProps['to']}
          className="text-primary mt-4 inline-flex items-center gap-1.5 text-base font-semibold hover:underline"
        >
          Next: {nextLesson.title}
          <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      ) : null}
    </div>
  )
}
