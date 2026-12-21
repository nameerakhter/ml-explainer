import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn, type WithBasicProps } from '@/lib/utils'

type StepControlsProps = WithBasicProps<{
  playing: boolean
  onPlayToggle: () => void
  onStep: () => void
  onReset: () => void
  stepLabel?: string
  disabled?: boolean
}>

/** Play / pause / one step / reset for an iterative algorithm. */
export function StepControls({
  playing,
  onPlayToggle,
  onStep,
  onReset,
  stepLabel = '1 step',
  disabled = false,
  className,
  style,
}: StepControlsProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} style={style}>
      <Button size="lg" onClick={onPlayToggle} disabled={disabled && !playing} className="min-w-24" icon={playing ? <Pause aria-hidden /> : <Play aria-hidden />}>
        {playing ? 'Pause' : 'Play'}
      </Button>
      <Button size="lg" variant="outline" onClick={onStep} disabled={playing || disabled} icon={<StepForward aria-hidden />}>
        {stepLabel}
      </Button>
      <Button size="lg" variant="ghost" onClick={onReset} icon={<RotateCcw aria-hidden />}>
        Reset
      </Button>
    </div>
  )
}
