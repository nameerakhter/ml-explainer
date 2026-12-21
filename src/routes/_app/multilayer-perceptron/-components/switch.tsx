import { useId } from 'react'

import { cn } from '@/lib/utils'

type SwitchProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** A light switch: a large on/off toggle with a label. */
export function Switch({ label, checked, onChange }: SwitchProps) {
  const id = useId()
  return (
    <div className="flex items-center gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'focus-visible:ring-ring/50 relative h-8 w-14 cursor-pointer rounded-full border transition-colors outline-none focus-visible:ring-3',
          checked ? 'bg-primary border-primary' : 'bg-muted',
        )}
      >
        <span
          className={cn(
            'bg-background absolute top-1 left-1 size-6 rounded-full shadow transition-transform',
            checked && 'translate-x-6',
          )}
        />
      </button>
      <label htmlFor={id} className="text-sm font-medium">
        {label}: <span className="font-mono">{checked ? 'up (1)' : 'down (0)'}</span>
      </label>
    </div>
  )
}
