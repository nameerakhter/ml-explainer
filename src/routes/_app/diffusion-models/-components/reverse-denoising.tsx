import { useMemo, useState } from 'react'

import { Cloud } from './cloud'
import { ShapeToggle } from './shape-toggle'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ParamSlider, Plot, StepControls, useStepLoop } from '@/components/viz'
import {
  createSchedule,
  predictClean,
  predictNoise,
  reverseTrajectory,
  sampleNoise,
  shapeCentres,
  shareNearShape,
  STEPS,
  type ShapeName,
} from '@/lib/ml/diffusion'

const DOTS = 300
const ARROWS = 30
const NEAR = 0.25
const SCHEDULE = createSchedule('linear')

export function ReverseDenoising() {
  const [shape, setShape] = useState<ShapeName>('moons')
  const [fresh, setFresh] = useState(true)
  const [seed, setSeed] = useState(1)
  const [done, setDone] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [arrows, setArrows] = useState(false)
  const { playing, setPlaying } = useStepLoop({
    intervalMs: 80,
    speed,
    onTick: () => {
      setDone((value) => Math.min(STEPS, value + 1))
      return done + 1 < STEPS
    },
  })

  const centres = useMemo(() => shapeCentres(shape), [shape])
  const frames = useMemo(
    () => reverseTrajectory(sampleNoise(DOTS, seed * 7), centres, SCHEDULE, fresh ? seed * 7 + 1 : null),
    [centres, seed, fresh],
  )

  const points = frames[done]
  const t = STEPS - done
  const near = Math.round(shareNearShape(points, centres, NEAR) * 100)

  const restart = () => {
    setPlaying(false)
    setDone(0)
  }

  return (
    <Playground
      title="Remove noise, one step at a time"
      description="Start from pure noise. Press Play. The denoiser pushes the dots back to a shape."
      legend={[
        { label: 'dots being cleaned', color: 'var(--viz-data)' },
        { label: 'the shape the denoiser knows (faint)', color: 'var(--viz-model)', shape: 'area' },
        ...(arrows
          ? [{ label: 'arrows: where the denoiser guesses a dot came from', color: 'var(--viz-highlight)', shape: 'line' as const }]
          : []),
      ]}
      readout={
        <Readout>
          <p>
            <Value>{done}</Value> of {STEPS} steps undone (now at t = <Value>{t}</Value>).{' '}
            <Value>{near}%</Value> of the dots are close to the shape.
          </p>
          <p>{describe(t)}</p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={setPlaying}
            onStep={() => setDone((value) => Math.min(STEPS, value + 1))}
            onReset={restart}
            step={done}
            finished={done >= STEPS}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <ParamSlider
            label="Reverse steps done"
            value={done}
            min={0}
            max={STEPS}
            step={1}
            valueText={(v) => `${v} of ${STEPS} steps undone`}
            onChange={(v) => {
              setPlaying(false)
              setDone(v)
            }}
          />
          <ShapeToggle
            label="Shape the denoiser knows"
            value={shape}
            onChange={(next) => {
              restart()
              setShape(next)
            }}
          />
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-sm font-medium">Fresh noise after each step?</span>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={fresh ? 'yes' : 'no'}
              onValueChange={(next) => {
                if (!next) return
                restart()
                setFresh(next === 'yes')
              }}
              aria-label="Fresh noise after each step"
            >
              <ToggleGroupItem value="yes">Yes (DDPM)</ToggleGroupItem>
              <ToggleGroupItem value="no">No (DDIM)</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <Button
              variant="outline"
              onClick={() => {
                restart()
                setSeed((value) => value + 1)
              }}
            >
              New starting noise
            </Button>
            <label className="flex min-h-8 cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={arrows} onChange={(event) => setArrows(event.target.checked)} className="accent-primary size-4" />
              Show guess arrows
            </label>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={done === STEPS && near >= 90}>Run all {STEPS} steps and land at least 90% of the dots on the shape.</TryThis>
          <TryThis done={arrows && done === 0}>Turn on the arrows before step 1. Where do they all point?</TryThis>
          <TryThis done={shape === 'spiral' && done === STEPS}>Switch to the spiral. Watch the same starting noise become a different picture.</TryThis>
        </>
      }
    >
      <div className="mx-auto w-full max-w-md">
        <Plot
          label={`${DOTS} dots after ${done} denoising steps`}
          description={describe(t)}
          xDomain={[-3.5, 3.5]}
          yDomain={[-3.5, 3.5]}
          xLabel="pixel 1"
          yLabel="pixel 2"
          aspectRatio={1}
          maxHeight={448}
        >
          {({ x, y, clipPath }) => (
            <>
              <Cloud points={centres} color="var(--viz-model)" radius={8} opacity={0.15} />
              <Cloud points={points} />
              {arrows && t > 0 ? (
                <g stroke="var(--viz-highlight)" strokeWidth={1.5} fill="var(--viz-highlight)" clipPath={clipPath} aria-hidden="true">
                  {points.slice(0, ARROWS).map((point, i) => {
                    const alphaBar = SCHEDULE.alphaBar[t]
                    const [gx, gy] = predictClean(point, predictNoise(point, centres, alphaBar), alphaBar)
                    return (
                      <g key={i}>
                        <line x1={x(point[0])} y1={y(point[1])} x2={x(gx)} y2={y(gy)} />
                        <circle cx={x(gx)} cy={y(gy)} r={2.5} />
                      </g>
                    )
                  })}
                </g>
              ) : null}
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}

function describe(t: number) {
  if (t === STEPS) return 'This is pure random noise. No shape yet.'
  if (t > 60) return 'Still mostly noise. Early steps only decide the rough layout.'
  if (t > 25) return 'The dots are gathering. A rough shape is forming.'
  if (t > 0) return 'Late steps sharpen the details.'
  return 'Finished. These dots are new: none was copied from the noising demo.'
}
