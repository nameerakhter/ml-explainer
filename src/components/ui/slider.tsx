import { Slider as SliderPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '@/lib/utils'

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  /**
   * Spoken words for a thumb's value, e.g. `(v) => \`${v} percent\``.
   * Goes on the thumb, which is the focusable `role="slider"` element.
   */
  getAriaValueText?: (value: number, index: number) => string
  /** Extra props for every thumb. */
  thumbProps?: React.ComponentProps<typeof SliderPrimitive.Thumb>
}

/**
 * The thumb (not the root) is the focusable `role="slider"`, so
 * `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-valuetext`
 * go to each thumb. `<label htmlFor>` cannot name a slider: use
 * `aria-labelledby` with the label's id instead.
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbProps,
  getAriaValueText,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-valuetext': ariaValueText,
  ...props
}: SliderProps) {
  const _values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min, max]

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        'relative flex w-full touch-none items-center py-2 select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-muted data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-primary select-none data-horizontal:h-full data-vertical:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className="relative block size-4.5 shrink-0 cursor-grab rounded-full border-2 border-primary bg-background shadow-sm ring-ring/40 transition-[color,box-shadow] select-none after:absolute after:-inset-3 hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden active:cursor-grabbing active:ring-4 disabled:pointer-events-none disabled:opacity-50"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-valuetext={
            getAriaValueText && _values[index] !== undefined
              ? getAriaValueText(_values[index], index)
              : ariaValueText
          }
          {...thumbProps}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
