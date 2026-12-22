import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { ShapeName } from '@/lib/ml/diffusion'

export function ShapeToggle({
  label,
  value,
  onChange,
}: {
  label: string
  value: ShapeName
  onChange: (shape: ShapeName) => void
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={value}
        onValueChange={(next) => {
          if (next) onChange(next as ShapeName)
        }}
        aria-label={label}
      >
        <ToggleGroupItem value="moons">Two moons</ToggleGroupItem>
        <ToggleGroupItem value="spiral">Spiral</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
