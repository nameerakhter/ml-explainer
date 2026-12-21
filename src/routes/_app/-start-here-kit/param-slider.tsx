import { Slider } from 'radix-ui'
import { useId } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

type ParamSliderProps = WithBasicProps<{
  label: React.ReactNode
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  /** How the value is printed next to the label. */
  format?: (value: number) => string
  /** What a screen reader hears, in words. */
  valueText?: (value: number) => string
  hint?: React.ReactNode
}>

/** Label + mono value + slider. The thumb is large enough for a thumb on a phone. */
export function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => v.toFixed(1),
  valueText,
  hint,
  className,
  style,
}: ParamSliderProps) {
  const id = useId()
  return (
    <div className={cn('space-y-2', className)} style={style}>
      <div className="flex items-baseline justify-between gap-3">
        <span id={id} className="text-foreground text-sm font-medium">
          {label}
        </span>
        <span className="text-foreground font-mono text-sm tabular-nums">{format(value)}</span>
      </div>
      <Slider.Root
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([next]) => onChange(next)}
        className="relative flex h-6 w-full touch-none items-center select-none"
      >
        <Slider.Track className="bg-muted relative h-1.5 grow overflow-hidden rounded-full">
          <Slider.Range className="bg-primary absolute h-full" />
        </Slider.Track>
        <Slider.Thumb
          aria-labelledby={id}
          aria-valuetext={valueText ? valueText(value) : format(value)}
          className="border-primary bg-background ring-ring/50 relative block size-5 rounded-full border-2 shadow-sm transition-shadow outline-none after:absolute after:-inset-3 hover:ring-4 focus-visible:ring-4"
        />
      </Slider.Root>
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  )
}
