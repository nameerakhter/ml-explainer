import { Slider as SliderPrimitive } from 'radix-ui'
import { useId } from 'react'

import { cn, type WithBasicProps } from '@/lib/utils'

type LabeledSliderProps = WithBasicProps<{
  /** Visible label. It also names the slider thumb for screen readers. */
  label: React.ReactNode
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  /** What a screen reader says for the current value, e.g. "4 test days". */
  valueText: (value: number) => string
}>

/**
 * Slider whose focusable thumb carries the label and a spoken value.
 * (The shared shadcn Slider puts aria props on the root, which screen readers skip.)
 */
export function LabeledSlider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  valueText,
  className,
  style,
}: LabeledSliderProps) {
  const labelId = useId()
  return (
    <div className={cn('space-y-2', className)} style={style}>
      <p id={labelId} className="text-sm font-medium">
        {label}
      </p>
      <SliderPrimitive.Root
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next)}
        className="relative flex w-full touch-none items-center py-2 select-none"
      >
        <SliderPrimitive.Track className="bg-muted relative h-1 grow overflow-hidden rounded-full">
          <SliderPrimitive.Range className="bg-primary absolute h-full" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-labelledby={labelId}
          aria-valuetext={valueText(value)}
          className="border-ring ring-ring/50 relative block size-4 shrink-0 rounded-full border bg-white transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden"
        />
      </SliderPrimitive.Root>
    </div>
  )
}
