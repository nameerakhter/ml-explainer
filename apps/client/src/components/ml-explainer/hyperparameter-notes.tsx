import { cn, type WithBasicProps } from '@/lib/utils'

type HyperparameterNote = {
  name: string
  text: string
}

type HyperparameterNotesProps = WithBasicProps<{
  notes: HyperparameterNote[]
}>

export function HyperparameterNotes({
  notes,
  className,
  style,
}: HyperparameterNotesProps) {
  return (
    <div
      className={cn(
        'border-border space-y-3 border-t pt-4',
        className,
      )}
      style={style}
    >
      {notes.map((note) => (
        <div key={note.name} className="space-y-1">
          <p className="text-foreground text-sm font-medium">{note.name}</p>
          <p className="text-muted-foreground text-sm/relaxed">{note.text}</p>
        </div>
      ))}
    </div>
  )
}
