import { PixelGrid } from './pixel-grid'

import type { PixelIcon } from '@/lib/ml/datasets/pixel-icons'
import { cn } from '@/lib/utils'

type IconPickerProps = {
  label: string
  icons: PixelIcon[]
  selected: string
  onSelect: (id: string) => void
}

export function IconPicker({ label, icons, selected, onSelect }: IconPickerProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-2">
        {icons.map((icon) => (
          <button
            key={icon.id}
            type="button"
            title={icon.name}
            aria-label={icon.name}
            aria-pressed={icon.id === selected}
            onClick={() => onSelect(icon.id)}
            className={cn(
              'rounded-md border-2 p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              icon.id === selected ? 'border-primary bg-primary/10' : 'border-transparent hover:bg-muted',
            )}
          >
            <PixelGrid pixels={icon.pixels} className="size-9" />
          </button>
        ))}
      </div>
    </div>
  )
}
