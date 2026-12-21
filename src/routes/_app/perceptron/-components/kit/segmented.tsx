import { cn, type WithBasicProps } from '@/lib/utils'

type SegmentedProps<T extends string> = WithBasicProps<{
  label: string
  value: T
  options: { value: T; label: React.ReactNode }[]
  onChange: (value: T) => void
}>

/** A row of mutually exclusive buttons (radio group). */
export default function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  style,
}: SegmentedProps<T>) {
  return (
    <div className={cn('space-y-1.5', className)} style={style}>
      <p className="text-foreground text-sm font-medium">{label}</p>
      <div role="radiogroup" aria-label={label} className="bg-muted inline-flex flex-wrap gap-1 rounded-lg p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            onClick={() => onChange(option.value)}
            className={cn(
              'focus-visible:ring-ring/50 min-h-8 cursor-pointer rounded-md px-3 py-1 text-sm transition-colors outline-none focus-visible:ring-3',
              option.value === value
                ? 'bg-background text-foreground font-medium shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
