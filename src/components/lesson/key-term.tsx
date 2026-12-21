import { Link } from '@tanstack/react-router'
import { BookOpenIcon } from 'lucide-react'
import { useRef, useState } from 'react'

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

const OPEN_DELAY_MS = 250
const CLOSE_DELAY_MS = 150

/**
 * Inline term with its glossary definition.
 * Mouse: opens on hover. Keyboard: opens on focus, Esc closes.
 * Touch or click: toggles and moves focus into the card, so its links are reachable.
 */
export function KeyTerm({ id, children }: KeyTermProps) {
  const entry = getGlossaryEntry(id)
  const lesson = entry.lesson ? getLesson(entry.lesson) : undefined
  const [open, setOpen] = useState(false)
  // Pinned = opened by click/tap. It stays open until click, Esc or click outside.
  const [pinned, setPinned] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const content = useRef<HTMLDivElement>(null)
  // True while Radix returns focus to the term after a close, so that focus does not reopen it.
  const restoringFocus = useRef(false)

  function schedule(next: boolean, delay: number) {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(next), delay)
  }

  function cancel() {
    window.clearTimeout(timer.current)
  }

  function close() {
    cancel()
    setOpen(false)
    setPinned(false)
  }

  function onHoverEnd(event: React.PointerEvent) {
    if (event.pointerType !== 'mouse' || pinned) return
    schedule(false, CLOSE_DELAY_MS)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className="cursor-help rounded-sm font-medium text-foreground underline decoration-primary/60 decoration-dotted decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          onClick={(event) => {
            // Replace Radix's toggle: a click pins a hover-opened card instead of closing it.
            event.preventDefault()
            if (pinned) {
              close()
              return
            }
            cancel()
            setPinned(true)
            if (open) content.current?.focus()
            else setOpen(true)
          }}
          onPointerEnter={(event) => {
            if (event.pointerType !== 'mouse' || open) return
            schedule(true, OPEN_DELAY_MS)
          }}
          onPointerLeave={onHoverEnd}
          onFocus={(event) => {
            if (restoringFocus.current) return
            if (!open && event.currentTarget.matches(':focus-visible')) {
              cancel()
              setOpen(true)
            }
          }}
          onBlur={(event) => {
            const next = event.relatedTarget
            if (pinned || (next && content.current?.contains(next))) return
            close()
          }}
        >
          {children ?? entry.term}
        </button>
      </PopoverTrigger>
      <PopoverContent
        ref={content}
        className="flex w-80 flex-col gap-2 text-sm"
        align="start"
        onOpenAutoFocus={(event) => {
          // Hover and keyboard focus only preview the card; focus stays on the term.
          if (!pinned) event.preventDefault()
        }}
        onCloseAutoFocus={() => {
          restoringFocus.current = true
          window.setTimeout(() => (restoringFocus.current = false))
        }}
        onPointerEnter={cancel}
        onPointerLeave={onHoverEnd}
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
