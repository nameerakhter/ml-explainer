import { useId } from 'react'

import { Slider } from '@/components/ui/slider'
import { cn, type WithBasicProps } from '@/lib/utils'

type ParamSliderProps = WithBasicProps<{
  label: React.ReactNode
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  /** How the number is shown next to the label. */
  format?: (value: number) => string
  /** What a screen reader says for the value. Defaults to `format`. */
  valueText?: (value: number) => string
  disabled?: boolean
}>

/** Label + monospaced value + slider. */
export default function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => v.toFixed(2),
  valueText,
  disabled,
  className,
  style,
}: ParamSliderProps) {
  const id = useId()
  return (
    <div className={cn('space-y-2', className)} style={style}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label id={id} className="text-foreground font-medium">
          {label}
        </label>
        <span className="text-muted-foreground font-mono text-xs tabular-nums">{format(value)}</span>
      </div>
      <Slider
        aria-labelledby={id}
        aria-valuetext={(valueText ?? format)(value)}
        min={min}
        max={max}
        step={step}
        value={[value]}
        disabled={disabled}
        onValueChange={([next]) => onChange(next)}
        className="py-2"
      />
    </div>
  )
}
