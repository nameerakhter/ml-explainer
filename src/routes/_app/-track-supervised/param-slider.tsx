import { Slider as SliderPrimitive } from 'radix-ui'
import { useId } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

type ParamSliderProps = WithBasicProps<{
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  /** Text after the label, for example "3" or "0.10". Defaults to the value. */
  display?: string
  /** Value in words for screen readers, for example "degree 3, a cubic curve". */
  valueText?: string
}>

/** Label + mono value + slider. Keyboard: arrow keys, Home, End, Page Up/Down. */
export function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
  valueText,
  className,
  style,
}: ParamSliderProps) {
  const id = useId()
  return (
    <div className={cn('space-y-2.5', className)} style={style}>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span id={id} className="font-medium">
          {label}
        </span>
        <span className="font-mono tabular-nums">{display ?? value}</span>
      </div>
      <SliderPrimitive.Root
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([next]) => onChange(next)}
        className="relative flex w-full touch-none items-center py-2 select-none"
      >
        <SliderPrimitive.Track className="bg-muted relative h-1.5 grow overflow-hidden rounded-full">
          <SliderPrimitive.Range className="bg-primary absolute h-full" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-labelledby={id}
          aria-valuetext={valueText ?? display}
          className="border-primary bg-background ring-ring/50 relative block size-4 cursor-grab rounded-full border-2 shadow-sm transition-shadow after:absolute after:-inset-3 hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden active:cursor-grabbing"
        />
      </SliderPrimitive.Root>
    </div>
  )
}
