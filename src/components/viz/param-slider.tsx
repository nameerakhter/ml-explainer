import { useId } from 'react'

import { Slider } from '@/components/ui/slider'
import { cn, type WithBasicProps } from '@/lib/utils'

type ParamSliderProps = WithBasicProps<{
  /** Short name of the knob, e.g. "Learning rate". */
  label: React.ReactNode
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  /** Text shown next to the label. Default: the value with the step's decimals. */
  format?: (value: number) => string
  /**
   * What a screen reader says, in words, e.g. "0.10, a medium step".
   * Default: `format(value)`.
   */
  valueText?: (value: number) => string
  /** One line on what this knob does. */
  description?: React.ReactNode
  /** Optional color swatch that links the knob to a mark in the chart. */
  color?: string
  disabled?: boolean
}>

/** Label + live mono value + slider. Keyboard: arrows, Page Up/Down, Home/End. */
export function ParamSlider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  format,
  valueText,
  description,
  color,
  disabled,
  className,
  style,
}: ParamSliderProps) {
  const id = useId()
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`
  const display = (format ?? defaultFormat(step))(value)

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)} style={style}>
      <div className="flex items-baseline justify-between gap-3">
        <span
          id={labelId}
          className="flex items-center gap-2 text-sm font-medium"
        >
          {color ? (
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: color }}
            />
          ) : null}
          {label}
        </span>
        <output
          aria-hidden="true"
          className="tabular rounded-md bg-muted px-1.5 py-0.5 text-sm text-foreground"
        >
          {display}
        </output>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        disabled={disabled}
        onValueChange={([next]) => onChange(next)}
        thumbProps={{
          'aria-labelledby': labelId,
          'aria-describedby': description ? descriptionId : undefined,
          'aria-valuetext': valueText ? valueText(value) : display,
        }}
      />
      {description ? (
        <p id={descriptionId} className="text-xs/relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  )
}

function defaultFormat(step: number) {
  const decimals = Math.max(0, Math.min(4, Math.ceil(-Math.log10(step))))
  return (value: number) => value.toFixed(decimals)
}
