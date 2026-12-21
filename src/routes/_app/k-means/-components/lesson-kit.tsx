/**
 * Interim lesson building blocks for the unsupervised-learning track.
 *
 * The shared kit (`src/components/lesson/*`, see docs/plan/ui-redesign.md §7)
 * is being built on another branch. Until it lands on main, these local
 * versions follow the same names and roughly the same props, so swapping to
 * the shared kit is an import change. Do not import these outside Track 4.
 */
import { Link, type LinkProps } from '@tanstack/react-router'
import { CheckCircle2Icon, ChevronDownIcon, CircleIcon, XCircleIcon } from 'lucide-react'
import { useId, useState } from 'react'

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { getLesson } from '@/lib/curriculum'
import { cn, type WithBasicProps } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Links between lessons
// ---------------------------------------------------------------------------

type LessonLinkProps = React.PropsWithChildren<{ slug: string }>

/**
 * Link to another lesson by slug. Lessons that are not live yet render as
 * plain text with a "coming soon" hint, so the page never links to a 404.
 */
export function LessonLink({ slug, children }: LessonLinkProps) {
  const lesson = getLesson(slug)
  const label = children ?? lesson?.title ?? slug
  if (!lesson || lesson.status !== 'live') {
    return (
      <span
        className="decoration-muted-foreground/60 underline decoration-dotted underline-offset-4"
        title="This lesson is coming soon"
      >
        {label}
      </span>
    )
  }
  return (
    <Link
      to={`/${slug}` as LinkProps['to']}
      className="text-primary font-medium underline-offset-4 hover:underline"
    >
      {label}
    </Link>
  )
}

// ---------------------------------------------------------------------------
// KeyTerm
// ---------------------------------------------------------------------------

type KeyTermProps = React.PropsWithChildren<{ definition: string }>

/** A new term, shown in bold. Hover, focus or tap shows its definition. */
export function KeyTerm({ definition, children }: KeyTermProps) {
  const [open, setOpen] = useState(false)
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="text-foreground decoration-primary/60 cursor-help font-semibold underline decoration-dotted underline-offset-4"
          >
            <dfn className="not-italic">{children}</dfn>
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-72 text-sm/snug">
          {definition}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// ---------------------------------------------------------------------------
// Legend
// ---------------------------------------------------------------------------

export type LegendItem = { label: string; swatch: React.ReactNode }

type LegendProps = WithBasicProps<{ items: LegendItem[] }>

/** Legend placed before the visual it explains. */
export function Legend({ items, className, style }: LegendProps) {
  return (
    <ul
      className={cn(
        'text-muted-foreground flex flex-wrap gap-x-4 gap-y-1.5 text-xs',
        className,
      )}
      style={style}
      aria-label="Legend"
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <svg viewBox="-8 -8 16 16" className="size-4" aria-hidden="true">
            {item.swatch}
          </svg>
          {item.label}
        </li>
      ))}
    </ul>
  )
}

// ---------------------------------------------------------------------------
// Readout
// ---------------------------------------------------------------------------

type ReadoutProps = WithBasicProps<React.PropsWithChildren>

/** Live sentence(s) that describe the widget state in words. */
export function Readout({ children, className, style }: ReadoutProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'border-primary/40 bg-primary/5 text-foreground rounded-lg border-l-4 px-4 py-3 text-sm/relaxed',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  )
}

/** A number inside a readout: mono, tabular digits. */
export function Num({ children }: React.PropsWithChildren) {
  return <span className="font-mono font-semibold tabular-nums">{children}</span>
}

// ---------------------------------------------------------------------------
// TryThis
// ---------------------------------------------------------------------------

export type Goal = { id: string; text: React.ReactNode; done: boolean }

type TryThisProps = WithBasicProps<{ goals: Goal[] }>

/** 1–3 goals for a widget. Each ticks when its `done` flag is true. */
export function TryThis({ goals, className, style }: TryThisProps) {
  const doneCount = goals.filter((goal) => goal.done).length
  return (
    <div
      className={cn('bg-muted/40 rounded-lg px-4 py-3', className)}
      style={style}
    >
      <p className="text-foreground mb-2 flex items-center justify-between text-xs font-semibold tracking-wide uppercase">
        <span>Try this</span>
        <span className="text-muted-foreground font-mono normal-case tabular-nums">
          {doneCount}/{goals.length} done
        </span>
      </p>
      <ul className="space-y-1.5">
        {goals.map((goal) => (
          <li key={goal.id} className="flex items-start gap-2 text-sm/snug">
            {goal.done ? (
              <CheckCircle2Icon
                className="text-ml-accent mt-0.5 size-4 shrink-0"
                aria-label="Done"
              />
            ) : (
              <CircleIcon
                className="text-muted-foreground mt-0.5 size-4 shrink-0"
                aria-label="Not done yet"
              />
            )}
            <span className={cn(goal.done && 'text-muted-foreground')}>
              {goal.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------------------------------------------------------------------------
// QuickCheck
// ---------------------------------------------------------------------------

export type QuickCheckOption = {
  text: React.ReactNode
  correct?: boolean
  /** Why this answer is right or wrong. */
  feedback: React.ReactNode
}

type QuickCheckProps = WithBasicProps<{
  question: React.ReactNode
  options: QuickCheckOption[]
}>

/** One multiple-choice question with feedback for every answer. Not graded. */
export function QuickCheck({ question, options, className, style }: QuickCheckProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const name = useId()
  const pickedOption = picked === null ? null : options[picked]

  return (
    <fieldset
      className={cn('border-border bg-card rounded-xl border p-4  md:px-5', className)}
      style={style}
    >
      <legend className="text-primary px-1 text-xs font-semibold tracking-wide uppercase">
        Quick check
      </legend>
      <p className="text-foreground mb-3 text-base font-medium">{question}</p>
      <div className="space-y-2">
        {options.map((option, index) => {
          const isPicked = picked === index
          return (
            <label
              key={index}
              className={cn(
                'border-border hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2 text-sm/snug transition-colors',
                isPicked && option.correct && 'border-ml-accent bg-ml-accent/10',
                isPicked && !option.correct && 'border-ml-class-1 bg-ml-class-1/10',
              )}
            >
              <input
                type="radio"
                name={name}
                className="accent-primary mt-0.5"
                checked={isPicked}
                onChange={() => setPicked(index)}
              />
              <span>{option.text}</span>
            </label>
          )
        })}
      </div>
      {pickedOption ? (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 text-sm/relaxed"
        >
          {pickedOption.correct ? (
            <CheckCircle2Icon className="text-ml-accent mt-0.5 size-4 shrink-0" />
          ) : (
            <XCircleIcon className="text-ml-class-1 mt-0.5 size-4 shrink-0" />
          )}
          <p>
            <strong>{pickedOption.correct ? 'Yes. ' : 'Not quite. '}</strong>
            {pickedOption.feedback}
          </p>
        </div>
      ) : null}
    </fieldset>
  )
}

// ---------------------------------------------------------------------------
// MathReveal
// ---------------------------------------------------------------------------

type MathRevealProps = WithBasicProps<
  React.PropsWithChildren<{
    /** The idea in plain words, always visible. */
    summary: React.ReactNode
    label?: string
  }>
>

/** Plain-words summary first; "Show the math" expands the formulas. */
export function MathReveal({
  summary,
  label = 'Show the math',
  children,
  className,
  style,
}: MathRevealProps) {
  return (
    <Collapsible
      className={cn('border-border rounded-xl border px-4 py-3 md:px-5', className)}
      style={style}
    >
      <div className="text-foreground/90 text-base/relaxed">{summary}</div>
      <CollapsibleTrigger className="text-primary group mt-2 flex items-center gap-1 text-sm font-medium hover:underline">
        <ChevronDownIcon className="size-4 transition-transform group-data-[state=open]:rotate-180" />
        <span className="group-data-[state=open]:hidden">{label}</span>
        <span className="hidden group-data-[state=open]:inline">Hide the math</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="text-foreground/90 mt-3 space-y-3 text-base/relaxed">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

// ---------------------------------------------------------------------------
// Recap
// ---------------------------------------------------------------------------

type RecapProps = WithBasicProps<{
  items: React.ReactNode[]
  nextSlug?: string
}>

/** "You can now…" list plus a pointer to the next lesson. */
export function Recap({ items, nextSlug, className, style }: RecapProps) {
  const next = nextSlug ? getLesson(nextSlug) : undefined
  return (
    <div
      className={cn('border-border bg-card rounded-xl border p-5 ', className)}
      style={style}
    >
      <p className="text-foreground mb-3 text-lg font-semibold">You can now…</p>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2 text-base/snug">
            <CheckCircle2Icon className="text-ml-accent mt-1 size-4 shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {next ? (
        <p className="border-border text-muted-foreground mt-5 border-t pt-4 text-sm">
          Next lesson:{' '}
          <LessonLink slug={next.slug}>{next.title}</LessonLink>
          {' — '}
          {next.question}
        </p>
      ) : null}
    </div>
  )
}
