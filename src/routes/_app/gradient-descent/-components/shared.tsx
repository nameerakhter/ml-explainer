import { cn } from '@/lib/utils'

export type Preset = { label: string; value: number }

/** A row of buttons that set the learning rate to a named value. */
export function PresetButtons({
  presets,
  value,
  onPick,
}: {
  presets: Preset[]
  value: number
  onPick: (value: number) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Learning-rate presets">
      {presets.map((preset) => (
        <button
          key={preset.label}
          type="button"
          aria-pressed={Math.abs(value - preset.value) < 1e-9}
          onClick={() => onPick(preset.value)}
          className={cn(
            'border-border focus-visible:ring-ring/50 min-h-9 rounded-full border px-3 text-sm outline-none focus-visible:ring-3',
            Math.abs(value - preset.value) < 1e-9
              ? 'bg-primary text-primary-foreground border-primary'
              : 'hover:bg-muted',
          )}
        >
          {preset.label} <span className="font-mono text-xs opacity-80">{preset.value}</span>
        </button>
      ))}
    </div>
  )
}

export function formatRate(value: number) {
  return value < 0.01 ? value.toFixed(4) : value.toFixed(3)
}

/** Did the last few steps flip direction every time? */
export function isZigzag(values: number[], count = 5) {
  if (values.length < count + 2) return false
  const tail = values.slice(-(count + 1))
  const deltas = tail.slice(1).map((v, i) => v - tail[i])
  return deltas.every((d, i) => i === 0 || Math.sign(d) === -Math.sign(deltas[i - 1])) && deltas.some((d) => Math.abs(d) > 1e-3)
}
