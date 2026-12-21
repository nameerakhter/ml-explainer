/**
 * Temporary lesson kit for the generalization track.
 * Mirrors the planned `@/components/lesson` API (Readout, TryThis, QuickCheck, MathReveal,
 * KeyTerm, Recap) so pages can switch to the shared kit with an import change once it lands.
 */
import { Link } from '@tanstack/react-router'
import { CheckCircle2Icon, CircleIcon, ChevronDownIcon, TargetIcon } from 'lucide-react'
import { Popover } from 'radix-ui'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { getLesson } from '@/lib/curriculum'
import { cn, type WithBasicProps } from '@/lib/utils'

/** Live sentence(s) that narrate a widget's state in words. */
export function Readout({ children, className, style }: WithBasicProps<React.PropsWithChildren>) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'bg-muted/60 text-foreground rounded-lg border-l-4 border-l-primary px-4 py-3 text-sm/relaxed md:text-base/relaxed',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  )
}

/** Mono, tabular number for readouts. */
export function Num({ children }: React.PropsWithChildren) {
  return <span className="font-mono font-semibold tabular-nums">{children}</span>
}

type Goal = { label: React.ReactNode; done: boolean }

/** A list of goals for a widget. Each goal ticks when the reader reaches it. */
export function TryThis({ goals, className, style }: WithBasicProps<{ goals: Goal[] }>) {
  const doneCount = goals.filter((goal) => goal.done).length
  return (
    <div className={cn('border-border rounded-lg border px-4 py-3', className)} style={style}>
      <p className="text-foreground mb-2 flex items-center gap-2 text-sm font-semibold">
        <TargetIcon className="text-primary size-4" aria-hidden />
        Try this
        <span className="text-muted-foreground ml-auto text-xs font-normal">
          {doneCount}/{goals.length} done
        </span>
      </p>
      <ul className="space-y-2">
        {goals.map((goal, index) => (
          <li key={index} className="flex items-start gap-2 text-sm/relaxed">
            {goal.done ? (
              <CheckCircle2Icon className="text-primary mt-0.5 size-4 shrink-0" aria-label="Done" />
            ) : (
              <CircleIcon className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-label="Not done yet" />
            )}
            <span className={cn(goal.done && 'text-muted-foreground')}>{goal.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

type QuickCheckOption = { label: React.ReactNode; correct?: boolean; why: React.ReactNode }

/** One multiple-choice question with feedback for every answer. Not graded. */
export function QuickCheck({
  question,
  options,
  className,
  style,
}: WithBasicProps<{ question: React.ReactNode; options: QuickCheckOption[] }>) {
  const [picked, setPicked] = useState<number | null>(null)
  const chosen = picked === null ? null : options[picked]
  return (
    <div
      className={cn('bg-card border-border rounded-xl border p-4  md:px-5', className)}
      style={style}
    >
      <p className="text-primary mb-1 text-xs font-semibold tracking-wide uppercase">Quick check</p>
      <p className="text-foreground mb-3 font-medium">{question}</p>
      <div className="grid gap-2">
        {options.map((option, index) => {
          const isPicked = picked === index
          return (
            <button
              key={index}
              type="button"
              aria-pressed={isPicked}
              onClick={() => setPicked(index)}
              className={cn(
                'border-border hover:bg-muted rounded-lg border px-3 py-2 text-left text-sm/relaxed transition-colors',
                isPicked && option.correct && 'border-primary bg-primary/10',
                isPicked && !option.correct && 'border-destructive bg-destructive/10',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {chosen ? (
        <p role="status" className="text-foreground/90 mt-3 text-sm/relaxed">
          <strong>{chosen.correct ? 'Yes. ' : 'Not quite. '}</strong>
          {chosen.why}
        </p>
      ) : null}
    </div>
  )
}

/** Plain-words summary first; the formulas open on demand. */
export function MathReveal({
  summary,
  children,
  className,
  style,
}: WithBasicProps<React.PropsWithChildren<{ summary: React.ReactNode }>>) {
  const [open, setOpen] = useState(false)
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className={cn('border-border rounded-xl border px-4 py-3', className)}
      style={style}
    >
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-foreground/90 min-w-0 flex-1 text-sm/relaxed md:text-base/relaxed">{summary}</p>
        <CollapsibleTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            iconPosition="right"
            icon={<ChevronDownIcon className={cn('transition-transform', open && 'rotate-180')} aria-hidden />}
          >
            {open ? 'Hide the math' : 'Show the math'}
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="text-foreground/90 mt-3 space-y-3 text-sm/relaxed md:text-base/relaxed">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

/** A new term, defined on first use. Click, tap or press Enter to see the short definition. */
export function KeyTerm({
  definition,
  children,
}: React.PropsWithChildren<{ definition: string }>) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="text-foreground decoration-primary/60 cursor-help font-semibold underline decoration-dotted underline-offset-4"
        >
          {children}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={6}
          collisionPadding={12}
          className="bg-popover text-popover-foreground border-border z-50 max-w-72 rounded-lg border px-3 py-2 text-sm/relaxed shadow-md"
        >
          <span className="font-semibold">{children}: </span>
          {definition}
          <Popover.Arrow className="fill-popover" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

/** Link to another lesson. Shows plain text with "coming soon" while that lesson is not live. */
export function LessonLink({ slug, children }: React.PropsWithChildren<{ slug: string }>) {
  const lesson = getLesson(slug)
  const label = children ?? lesson?.title ?? slug
  if (lesson?.status !== 'live') {
    return (
      <span className="font-medium">
        {label}
        <span className="text-muted-foreground text-sm font-normal"> (lesson coming soon)</span>
      </span>
    )
  }
  return (
    <Link to={`/${slug}` as never} className="text-primary font-medium hover:underline">
      {label}
    </Link>
  )
}

/** "You can now…" list plus a pointer to the next lesson. */
export function Recap({
  items,
  nextSlug,
  className,
  style,
}: WithBasicProps<{ items: React.ReactNode[]; nextSlug?: string }>) {
  const next = nextSlug ? getLesson(nextSlug) : undefined
  return (
    <aside
      className={cn('border-primary/30 bg-primary/5 rounded-xl border px-5 py-4', className)}
      style={style}
    >
      <p className="text-primary mb-2 text-xs font-semibold tracking-wide uppercase">Recap</p>
      <p className="text-foreground mb-2 font-semibold">You can now…</p>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2 text-sm/relaxed md:text-base/relaxed">
            <CheckCircle2Icon className="text-primary mt-1 size-4 shrink-0" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {next ? (
        <p className="text-foreground/90 border-primary/20 mt-4 border-t pt-3 text-sm/relaxed md:text-base/relaxed">
          Next: <LessonLink slug={next.slug} /> — {next.question}
        </p>
      ) : null}
    </aside>
  )
}
