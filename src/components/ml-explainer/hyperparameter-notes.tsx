import { SlidersHorizontalIcon } from 'lucide-react'

import { cn, type WithBasicProps } from '@/lib/utils'

type HyperparameterNote = {
  name: string
  text: string
}

type HyperparameterNotesProps = WithBasicProps<{
  notes: HyperparameterNote[]
}>

/** "What each control does" list for a widget. */
export function HyperparameterNotes({
  notes,
  className,
  style,
}: HyperparameterNotesProps) {
  return (
    <div
      className={cn('flex flex-col gap-3 border-t pt-4', className)}
      style={style}
    >
      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        <SlidersHorizontalIcon className="size-3.5" aria-hidden="true" />
        What each control does
      </p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {notes.map((note) => (
          <div
            key={note.name}
            className="flex flex-col gap-0.5 rounded-lg bg-muted/50 px-3 py-2.5"
          >
            <dt className="text-sm font-semibold">{note.name}</dt>
            <dd className="text-sm/relaxed text-muted-foreground">
              {note.text}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
