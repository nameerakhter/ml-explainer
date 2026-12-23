import { TrackStamp } from '@/components/ui/track-stamp'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { CURRICULUM } from '@/lib/curriculum'
import { cn } from '@/lib/utils'

const MAX_TILT = 10

// Tracks 5, 1 and 7: the middle one is the only stamp on small screens.
const FAN = [
  { index: 4, className: 'max-sm:hidden -mr-4 [--roll:-9deg]' },
  { index: 0, className: 'relative z-10 -translate-y-3 [--roll:-2deg]' },
  { index: 6, className: 'max-sm:hidden -ml-4 [--roll:7deg]' },
]

export default function StampFan() {
  const reducedMotion = useReducedMotion()

  const tilt = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty('--tilt-x', `${-y * 2 * MAX_TILT}deg`)
    event.currentTarget.style.setProperty('--tilt-y', `${x * 2 * MAX_TILT}deg`)
  }

  return (
    <div
      aria-hidden="true"
      className="flex justify-center pt-6"
      onPointerMove={tilt}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--tilt-x')
        event.currentTarget.style.removeProperty('--tilt-y')
      }}
    >
      {FAN.map(({ index, className }, order) => {
        const track = CURRICULUM[index]
        return track ? (
          <div key={track.id} className={cn(className)}>
            <TrackStamp
              trackId={track.id}
              size="lg"
              tilted
              className="stamp-drop"
              style={{ animationDelay: `${order * 80}ms` }}
            />
          </div>
        ) : null
      })}
    </div>
  )
}
