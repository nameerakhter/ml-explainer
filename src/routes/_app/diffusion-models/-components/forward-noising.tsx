import * as d3 from 'd3'
import { useState } from 'react'

import { Cloud } from './cloud'
import { ShapeToggle } from './shape-toggle'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { DataPoint, ParamSlider, Plot, StepControls, useStepLoop } from '@/components/viz'
import {
  createSchedule,
  forwardTrajectory,
  sampleData,
  shapeCentres,
  STEPS,
  type ShapeName,
} from '@/lib/ml/diffusion'

const DOTS = 320
const SCHEDULE = createSchedule('linear')

const FRAMES = {
  moons: forwardTrajectory(sampleData(shapeCentres('moons'), DOTS, 3), SCHEDULE, 5),
  spiral: forwardTrajectory(sampleData(shapeCentres('spiral'), DOTS, 3), SCHEDULE, 5),
}

/** The dot the reader follows. Any index works; this one sits near the edge of both shapes. */
const FOLLOWED = 0

export function ForwardNoising() {
  const [shape, setShape] = useState<ShapeName>('moons')
  const [t, setT] = useState(0)
  const [speed, setSpeed] = useState(1)
  const { playing, setPlaying } = useStepLoop({
    intervalMs: 80,
    speed,
    onTick: () => {
      setT((value) => Math.min(STEPS, value + 1))
      return t + 1 < STEPS
    },
  })

  const frames = FRAMES[shape]
  const alphaBar = SCHEDULE.alphaBar[t]
  const signal = Math.sqrt(alphaBar)
  const noise = Math.sqrt(1 - alphaBar)
  const followed = frames[t][FOLLOWED]

  const reset = () => {
    setPlaying(false)
    setT(0)
  }

  return (
    <Playground
      title="Add noise, one step at a time"
      description="Each dot is one tiny picture. Move the slider and watch the shape dissolve."
      legend={[
        { label: 'tiny pictures (dots)', color: 'var(--viz-data)' },
        { label: 'one dot you follow, with its path', color: 'var(--viz-highlight)', shape: 'ring' },
      ]}
      readout={
        <Readout>
          <p>
            Step <Value>{t}</Value> of {STEPS}. A dot keeps <Value>{(signal * 100).toFixed(0)}%</Value> of
            its old position and carries noise of typical size <Value>{noise.toFixed(2)}</Value> (pure
            noise is 1.00).
          </p>
          <p>{describe(alphaBar)}</p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={setPlaying}
            onStep={() => setT((value) => Math.min(STEPS, value + 1))}
            onReset={reset}
            step={t}
            finished={t >= STEPS}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <ParamSlider
            label="Noising step t"
            value={t}
            min={0}
            max={STEPS}
            step={1}
            valueText={(v) => `step ${v} of ${STEPS}`}
            onChange={(v) => {
              setPlaying(false)
              setT(v)
            }}
          />
          <ShapeToggle
            label="Starting shape"
            value={shape}
            onChange={(next) => {
              reset()
              setShape(next)
            }}
          />
        </>
      }
      footer={
        <>
          <TryThis done={signal < 0.5}>Find a step where a dot keeps less than 50% of its old position.</TryThis>
          <TryThis done={t === STEPS}>Go all the way to step {STEPS}. Can you still tell which shape you started with?</TryThis>
        </>
      }
    >
      <div className="mx-auto w-full max-w-md">
        <Plot
          label={`Cloud of ${DOTS} dots after ${t} noising steps`}
          description={describe(alphaBar)}
          xDomain={[-3.5, 3.5]}
          yDomain={[-3.5, 3.5]}
          xLabel="pixel 1"
          yLabel="pixel 2"
          aspectRatio={1}
          maxHeight={448}
        >
          {({ x, y, clipPath }) => (
            <>
              <Cloud points={frames[t]} />
              <path
                d={
                  d3
                    .line<number>()
                    .x((i) => x(frames[i][FOLLOWED][0]))
                    .y((i) => y(frames[i][FOLLOWED][1]))(d3.range(t + 1)) ?? ''
                }
                fill="none"
                stroke="var(--viz-highlight)"
                strokeWidth={1.5}
                clipPath={clipPath}
              />
              <DataPoint x={followed[0]} y={followed[1]} hollow color="var(--viz-highlight)" radius={6} />
            </>
          )}
        </Plot>
      </div>
    </Playground>
  )
}

function describe(alphaBar: number) {
  if (alphaBar > 0.99) return 'The shape is still sharp.'
  if (alphaBar > 0.5) return 'The shape is blurry, but you can still see it.'
  if (alphaBar > 0.1) return 'Noise is now stronger than the picture. The shape is hard to see.'
  if (alphaBar > 0.01) return 'Only a faint trace of the shape is left.'
  return 'This is a round blob of noise. The shape is gone.'
}
