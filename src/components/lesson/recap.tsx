import { CheckIcon, CircleCheckBigIcon, PartyPopperIcon } from 'lucide-react'

import { useCurrentLesson } from './lesson-context'

import { Button } from '@/components/ui/button'
import {
  markLessonComplete,
  markLessonIncomplete,
  useLessonProgress,
} from '@/lib/progress'
import { cn, type WithBasicProps } from '@/lib/utils'

type RecapProps = WithBasicProps<{
  /** "You can now…" items, each finishing that sentence. */
  items?: React.ReactNode[]
  /** Lesson to mark complete. Default: the current lesson. */
  slug?: string
}>

/** "You can now…" checklist + a Mark complete button. */
export function Recap({ items, slug: slugProp, className, style }: RecapProps) {
  const current = useCurrentLesson()
  const slug = slugProp ?? current?.lesson.slug
  const status = useLessonProgress(slug ?? '')
  const done = status === 'done'

  return (
    <section
      aria-labelledby="recap-heading"
      className={cn(
        'flex flex-col gap-5 rounded-2xl border bg-paper p-6 md:p-8',
        className,
      )}
      style={style}
    >
      <h2
        id="recap-heading"
        className="font-display text-2xl font-extrabold tracking-tight md:text-3xl"
      >
        {items?.length ? 'You can now…' : 'Finished reading?'}
      </h2>
      {items?.length ? (
        <ul className="flex flex-col gap-3">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex items-start gap-3 text-[1.0625rem]/relaxed"
            >
              <span
                aria-hidden="true"
                className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-[4px] bg-success/15 text-success"
              >
                <CheckIcon className="size-3.5" strokeWidth={3} />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {slug ? (
        <div className="flex flex-wrap items-center gap-3 border-t pt-5">
          {done ? (
            <>
              <p
                className="flex items-center gap-2 font-medium text-success"
                role="status"
              >
                <PartyPopperIcon className="size-5" aria-hidden="true" />
                Lesson complete. Nice work!
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markLessonIncomplete(slug)}
              >
                Mark as not done
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" onClick={() => markLessonComplete(slug)}>
                <CircleCheckBigIcon data-icon="inline-start" />
                Mark lesson complete
              </Button>
              <p className="text-sm text-muted-foreground">
                Saved in this browser only.
              </p>
            </>
          )}
        </div>
      ) : null}
    </section>
  )
}
