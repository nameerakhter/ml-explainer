import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  StepForwardIcon,
} from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useInterval } from '@/hooks/use-interval'
import { cn, type WithBasicProps } from '@/lib/utils'

const SPEEDS = [0.5, 1, 2, 4] as const

type StepControlsProps = WithBasicProps<{
  playing: boolean
  onPlayingChange: (playing: boolean) => void
  onStep: () => void
  onReset: () => void
  /** Current iteration, shown as "Step 12". */
  step?: number
  /** Disable play and step, e.g. when the algorithm has converged. */
  finished?: boolean
  /** Speed multiplier. Shows a speed picker when `onSpeedChange` is given. */
  speed?: number
  onSpeedChange?: (speed: number) => void
}>

/** Play / pause / step / reset (+ speed) for any iterative algorithm. */
export function StepControls({
  playing,
  onPlayingChange,
  onStep,
  onReset,
  step,
  finished = false,
  speed = 1,
  onSpeedChange,
  className,
  style,
}: StepControlsProps) {
  return (
    <div
      role="group"
      aria-label="Playback controls"
      className={cn('flex flex-wrap items-center gap-2', className)}
      style={style}
    >
      <Button
        size="lg"
        onClick={() => onPlayingChange(!playing)}
        disabled={finished && !playing}
        aria-label={playing ? 'Pause' : 'Play'}
        className="min-w-24"
      >
        {playing ? (
          <PauseIcon data-icon="inline-start" />
        ) : (
          <PlayIcon data-icon="inline-start" />
        )}
        {playing ? 'Pause' : 'Play'}
      </Button>
      <Button
        size="lg"
        variant="outline"
        onClick={onStep}
        disabled={playing || finished}
      >
        <StepForwardIcon data-icon="inline-start" />
        Step
      </Button>
      <Button size="lg" variant="ghost" onClick={onReset}>
        <RotateCcwIcon data-icon="inline-start" />
        Reset
      </Button>

      {onSpeedChange ? (
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={String(speed)}
          onValueChange={(value) => {
            if (value) onSpeedChange(Number(value))
          }}
          aria-label="Speed"
        >
          {SPEEDS.map((option) => (
            <ToggleGroupItem
              key={option}
              value={String(option)}
              aria-label={`${option} times speed`}
              className="tabular"
            >
              {option}×
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : null}

      {step !== undefined ? (
        <span
          className="tabular ml-auto text-sm text-muted-foreground"
          aria-live="off"
        >
          Step {step}
        </span>
      ) : null}
    </div>
  )
}

type UseStepLoopOptions = {
  /** Called once per tick while playing. Return `false` to stop. */
  onTick: () => boolean | void
  /** Milliseconds between ticks at 1× speed. Default 400. */
  intervalMs?: number
  speed?: number
}

/**
 * Timer state for `StepControls`. It only ticks while `playing` is true,
 * so nothing moves until the reader presses Play.
 */
export function useStepLoop({
  onTick,
  intervalMs = 400,
  speed = 1,
}: UseStepLoopOptions) {
  const [playing, setPlaying] = useState(false)

  useInterval(
    () => {
      if (onTick() === false) setPlaying(false)
    },
    playing ? intervalMs / speed : null,
  )

  return { playing, setPlaying }
}
