import { PauseIcon, PlayIcon, RotateCcwIcon } from 'lucide-react'
import { useState } from 'react'

import { Readout, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import {
  DraggablePoint,
  Plot,
  PlotFunction,
  useStepLoop,
} from '@/components/viz'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

const START_W = -2.4
const MIN_W = 1
const LEARNING_RATE = 0.12
const W_DOMAIN: [number, number] = [-3, 4]

/** A loss curve shaped like a valley. The lowest point is at w = 1. */
function loss(w: number) {
  return 0.5 * (w - MIN_W) ** 2 + 0.3
}

function slope(w: number) {
  return w - MIN_W
}

/**
 * Hero widget: drag the ball along the loss curve, let go, and it rolls
 * downhill with gradient descent. With reduced motion it waits for the button.
 */
export default function GradientDescentTeaser() {
  const [w, setW] = useState(START_W)
  const [trail, setTrail] = useState<number[]>([])
  const reducedMotion = useReducedMotion()

  const { playing, setPlaying } = useStepLoop({
    intervalMs: 90,
    onTick: () => {
      const next = w - LEARNING_RATE * slope(w)
      setTrail((points) => [...points.slice(-24), w])
      setW(next)
      return Math.abs(slope(next)) > 0.02
    },
  })

  const currentSlope = slope(w)
  const atBottom = Math.abs(currentSlope) <= 0.02
  const direction = currentSlope > 0 ? 'left' : 'right'

  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-[0_24px_48px_-32px_color-mix(in_oklab,var(--primary)_45%,transparent)] md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Try it now
          </p>
          <p className="font-display text-lg/snug font-semibold">
            Drag the ball, then let go
          </p>
        </div>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPlaying(!playing)}
            disabled={atBottom && !playing}
          >
            {playing ? (
              <PauseIcon data-icon="inline-start" />
            ) : (
              <PlayIcon data-icon="inline-start" />
            )}
            {playing ? 'Pause' : 'Roll'}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Reset the ball"
            onClick={() => {
              setPlaying(false)
              setTrail([])
              setW(START_W)
            }}
          >
            <RotateCcwIcon />
          </Button>
        </div>
      </div>

      <Plot
        label="Loss curve with a ball that rolls downhill"
        xDomain={W_DOMAIN}
        yDomain={[0, 9]}
        xLabel="model knob (w)"
        yLabel="loss"
        aspectRatio={1.5}
        minHeight={210}
        maxHeight={320}
        xTicks={4}
        yTicks={4}
      >
        {({ x, y }) => (
          <>
            <path
              d={`M${x(MIN_W)},${y(0)} L${x(MIN_W)},${y(loss(MIN_W))}`}
              stroke="var(--viz-model)"
              strokeDasharray="3 4"
              aria-hidden="true"
            />
            <PlotFunction fn={loss} color="var(--viz-error)" strokeWidth={3} />
            {trail.map((value, index) => (
              <circle
                key={index}
                cx={x(value)}
                cy={y(loss(value))}
                r={3}
                fill="var(--viz-gradient)"
                opacity={0.15 + (0.5 * index) / Math.max(1, trail.length)}
                aria-hidden="true"
              />
            ))}
            {!atBottom ? (
              <SlopeArrow
                x1={x(w)}
                y1={y(loss(w)) - 22}
                length={Math.min(60, 14 + Math.abs(currentSlope) * 14)}
                direction={direction}
              />
            ) : null}
            {/* Arrow keys count as grabbing the ball: stop the roll so the next tick does not undo the move. */}
            <g
              onKeyDownCapture={(event) => {
                if (event.key.startsWith('Arrow')) setPlaying(false)
              }}
            >
              <DraggablePoint
                label="Ball on the loss curve"
                x={w}
                y={loss(w)}
                axis="x"
                step={0.1}
                radius={10}
                constrain={(point) => ({ x: point.x, y: loss(point.x) })}
                valueText={(point) =>
                  `w ${point.x.toFixed(1)}, loss ${loss(point.x).toFixed(2)}`
                }
                onDragStart={() => setPlaying(false)}
                onChange={(point) => {
                  setTrail([])
                  setW(point.x)
                }}
                onDragEnd={() => {
                  if (!reducedMotion) setPlaying(true)
                }}
              />
            </g>
          </>
        )}
      </Plot>

      <Readout>
        {atBottom ? (
          <p>
            The ball reached the bottom of the valley: loss{' '}
            <Value>{loss(w).toFixed(2)}</Value>. That is the best setting for
            this knob. Training a model is this, over and over.
          </p>
        ) : (
          <p>
            Loss is <Value>{loss(w).toFixed(2)}</Value>. The slope here is{' '}
            <Value>
              {currentSlope > 0 ? '+' : ''}
              {currentSlope.toFixed(2)}
            </Value>
            , so downhill is to the {direction}.{' '}
            {playing ? 'Rolling…' : 'Let go or press Roll.'}
          </p>
        )}
      </Readout>
    </div>
  )
}

function SlopeArrow({
  x1,
  y1,
  length,
  direction,
}: {
  x1: number
  y1: number
  length: number
  direction: 'left' | 'right'
}) {
  const sign = direction === 'left' ? -1 : 1
  const x2 = x1 + sign * length
  return (
    <g
      stroke="var(--viz-gradient)"
      strokeWidth={2.5}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1={x1} y1={y1} x2={x2} y2={y1} />
      <path
        d={`M${x2 - sign * 7},${y1 - 6} L${x2},${y1} L${x2 - sign * 7},${y1 + 6}`}
        fill="none"
      />
    </g>
  )
}
