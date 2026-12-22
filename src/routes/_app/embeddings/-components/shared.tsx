import type { LegendItem } from '@/components/viz'
import type { WordGroup } from '@/lib/ml/datasets/words'

export const GROUP_STYLE: Record<
  WordGroup,
  { color: string; shape: 'circle' | 'square' | 'triangle' | 'diamond' }
> = {
  people: { color: 'var(--viz-model)', shape: 'circle' },
  animals: { color: 'var(--viz-class-a)', shape: 'triangle' },
  fruit: { color: 'var(--viz-class-b)', shape: 'square' },
  vehicles: { color: 'var(--viz-gradient)', shape: 'diamond' },
}

export const GROUP_LEGEND: LegendItem[] = Object.entries(GROUP_STYLE).map(
  ([label, style]) => ({
    label,
    ...style,
  }),
)

/** A number with a real minus sign. */
export function fmt(value: number, digits = 1) {
  // Adding 0 turns "-0.00" into "0.00".
  const rounded = Number(value.toFixed(digits)) + 0
  return rounded.toFixed(digits).replace('-', '−')
}

export function fmtVector(vector: readonly number[]) {
  return `(${vector.map((value) => fmt(value)).join(', ')})`
}

export function WordSelect({
  label,
  value,
  words,
  onChange,
}: {
  label: string
  value: string
  words: readonly string[]
  onChange: (word: string) => void
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-lg border bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {words.map((word) => (
          <option key={word} value={word}>
            {word}
          </option>
        ))}
      </select>
    </label>
  )
}
