import { PauseIcon, PlayIcon, RotateCcwIcon, StepForwardIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn, type WithBasicProps } from '@/lib/utils'

type StepControlsProps = WithBasicProps<{
  playing: boolean
  onToggle: () => void
  onStep?: () => void
  onReset: () => void
  stepLabel?: string
}>

/** Play / pause / step / reset for iterative algorithms. */
export default function StepControls({
  playing,
  onToggle,
  onStep,
  onReset,
  stepLabel = 'Step',
  className,
  style,
}: StepControlsProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} style={style}>
      <Button size="lg" onClick={onToggle} className="min-w-24" icon={playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}>
        {playing ? 'Pause' : 'Play'}
      </Button>
      {onStep ? (
        <Button size="lg" variant="outline" onClick={onStep} disabled={playing} icon={<StepForwardIcon aria-hidden />}>
          {stepLabel}
        </Button>
      ) : null}
      <Button size="lg" variant="ghost" onClick={onReset} icon={<RotateCcwIcon aria-hidden />}>
        Reset
      </Button>
    </div>
  )
}
