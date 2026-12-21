import { Popover } from 'radix-ui'

type KeyTermProps = React.PropsWithChildren<{
  /** Plain-words definition shown on hover or tap. */
  definition: React.ReactNode
}>

/** A new term, defined on first use. Tap or focus it to see the definition. */
export function KeyTerm({ definition, children }: KeyTermProps) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="text-foreground decoration-primary/60 hover:decoration-primary focus-visible:ring-ring/50 inline cursor-help rounded-sm font-semibold underline decoration-dotted decoration-2 underline-offset-4 outline-none focus-visible:ring-3"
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
          <Popover.Arrow className="fill-border" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
