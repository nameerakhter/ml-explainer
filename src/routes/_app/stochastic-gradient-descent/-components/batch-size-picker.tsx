import { useId } from 'react'

import { cn } from '@/lib/utils'

type BatchSizePickerProps<T extends number> = {
  sizes: readonly T[]
  value: T
  onChange: (size: T) => void
  label: string
  description?: string
  /** Text for one option, e.g. "300 (all)". Default: the number. */
  format?: (size: T) => string
}

/** A row of radio buttons for a small set of batch sizes. Arrow keys move between them. */
export function BatchSizePicker<T extends number>({
  sizes,
  value,
  onChange,
  label,
  description,
  format = String,
}: BatchSizePickerProps<T>) {
  const id = useId()
  const move = (delta: number) => {
    const next = sizes[(sizes.indexOf(value) + delta + sizes.length) % sizes.length]
    onChange(next)
    document.getElementById(`${id}-${next}`)?.focus()
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={`${id}-label`} className="text-sm font-medium">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-description` : undefined}
        className="flex flex-wrap gap-1.5"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            event.preventDefault()
            move(1)
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault()
            move(-1)
          }
        }}
      >
        {sizes.map((size) => (
          <button
            key={size}
            id={`${id}-${size}`}
            type="button"
            role="radio"
            aria-checked={size === value}
            tabIndex={size === value ? 0 : -1}
            onClick={() => onChange(size)}
            className={cn(
              'tabular min-h-9 min-w-11 rounded-full border px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              size === value ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
            )}
          >
            {format(size)}
          </button>
        ))}
      </div>
      {description ? (
        <p id={`${id}-description`} className="text-xs/relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  )
}
