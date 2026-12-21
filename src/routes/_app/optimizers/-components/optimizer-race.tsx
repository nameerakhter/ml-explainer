import * as d3 from 'd3'
import { useId, useState } from 'react'

import RaceLossChart from './race-loss-chart'
import { RACER_STYLE } from './racers'
import SurfaceBackground from './surface-background'

import { Playground, Readout } from '@/components/lesson'
import {
  DataPoint,
  markerPath,
  ParamSlider,
  Plot,
  StepControls,
} from '@/components/viz'
import type { LossSurface, SurfaceId } from '@/lib/ml/loss-surfaces'
import {
  createRace,
  excessLoss,
  MAX_RACE_STEPS,
  type Race,
  type Racer,
  racerStatus,
  type RacerStatus,
  raceFinished,
  setRaceLrScale,
  stepRace,
} from '@/lib/ml/optimizer-race'
import type { OptimizerName } from '@/lib/ml/optimizers'
import { Segmented, TryThis, useRafRunner, type TryThisGoal } from '@/routes/_app/perceptron/-components/kit'

export type RaceInfo = {
  race: Race
  surfaceId: SurfaceId
  lrScale: number
  noisy: boolean
  visible: ReadonlySet<OptimizerName>
  status: Record<OptimizerName, RacerStatus>
}

type OptimizerRaceProps = {
  title: string
  description: string
  /** Surfaces the reader can pick from. One entry hides the picker. */
  surfaces: SurfaceId[]
  /** Optimizers the reader can show or hide. They all start shown. */
  optimizers: OptimizerName[]
  showNoise?: boolean
  goals: (info: RaceInfo) => TryThisGoal[]
}

type Store = {
  race: Race
  surfaceId: SurfaceId
  lrScale: number
  noisy: boolean
  visible: Set<OptimizerName>
  /** Speed multiplier from the playback controls. */
  speed: number
}

/** Steps per animation frame at 1× speed, and per press of Step. */
const STEPS_PER_FRAME = 2
const STEP_BUTTON = 5
const stepsPerFrame = (speed: number) => Math.max(1, Math.round(STEPS_PER_FRAME * speed))

/** Loss levels (above the lowest point) for the contour lines of each surface. */
const SURFACE_VIEW: Record<SurfaceId, { levels: number[] }> = {
  valley: { levels: [0.1, 0.5, 1, 2, 4, 8] },
  banana: { levels: [0.1, 0.5, 2, 5, 15, 50] },
  pothole: { levels: [0.2, 0.5, 1, 2, 3, 4] },
}

const SURFACE_SHORT: Record<SurfaceId, string> = {
  valley: 'Valley',
  banana: 'Banana',
  pothole: 'Pothole',
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

function describeRace(race: Race, visible: ReadonlySet<OptimizerName>, noisy: boolean) {
  const shown = race.racers.filter((r) => visible.has(r.name))
  if (shown.length === 0) return 'Tick at least one optimizer to see it race.'
  const withStatus = shown.map((racer) => ({ racer, status: racerStatus(race, racer) }))
  const names = (status: RacerStatus) =>
    withStatus.filter((w) => w.status === status).map((w) => RACER_STYLE[w.racer.name].label)

  if (race.step === 0) {
    return `All ${shown.length === 1 ? 'racers start' : `${shown.length} racers start`} at the same point on the ${race.surface.label.toLowerCase()}. Press Play to start the race.`
  }

  const parts: string[] = []
  const alive = withStatus.filter((w) => w.status !== 'diverged')
  if (alive.length > 1) {
    const leader = alive.reduce((best, w) =>
      excessLoss(race.surface, w.racer.losses[w.racer.losses.length - 1]) <
      excessLoss(race.surface, best.racer.losses[best.racer.losses.length - 1])
        ? w
        : best,
    )
    const gap = excessLoss(race.surface, leader.racer.losses[leader.racer.losses.length - 1])
    parts.push(`${RACER_STYLE[leader.racer.name].label} has the lowest loss so far, ${gap.toPrecision(2)} above the best possible.`)
  }
  const arrived = names('arrived')
  if (arrived.length > 0) parts.push(`${joinNames(arrived)} ${arrived.length === 1 ? 'has' : 'have'} reached the minimum.`)
  const stuck = names('stuck')
  if (stuck.length > 0) {
    parts.push(
      `${joinNames(stuck)} ${stuck.length === 1 ? 'is' : 'are'} stuck: ${stuck.length === 1 ? 'it has' : 'they have'} stopped making progress before the minimum.`,
    )
  }
  const diverged = names('diverged')
  if (diverged.length > 0) {
    parts.push(`${joinNames(diverged)} blew up: the steps were too big and the loss exploded.`)
  }
  const moving = names('moving')
  if (moving.length > 0) parts.push(`${joinNames(moving)} ${moving.length === 1 ? 'is' : 'are'} still rolling.`)
  if (noisy) parts.push('Noisy gradients are on, so the paths wiggle.')
  if (race.step >= MAX_RACE_STEPS) parts.push(`The race stops after ${MAX_RACE_STEPS} steps.`)
  return parts.join(' ')
}

function Swatch({ name }: { name: OptimizerName }) {
  const style = RACER_STYLE[name]
  return (
    <svg width={16} height={16} viewBox="-8 -8 16 16" aria-hidden="true" className="shrink-0">
      <path d={markerPath(style.shape, 5.5)} fill={style.color} />
    </svg>
  )
}

/** Four optimizers race from one start on a 2D loss surface seen from above. */
export default function OptimizerRace({ title, description, surfaces, optimizers, showNoise = false, goals }: OptimizerRaceProps) {
  const groupId = useId()
  // The rAF runner captures `tick` once, so the current store lives in a mutable holder it can always read.
  const [holder] = useState<{ store: Store }>(() => ({
    store: {
      race: createRace(surfaces[0], 1, false),
      surfaceId: surfaces[0],
      lrScale: 1,
      noisy: false,
      visible: new Set(optimizers),
      speed: 1,
    },
  }))
  const runner = useRafRunner(() => {
    const store = holder.store
    for (let i = 0; i < stepsPerFrame(store.speed) && store.race.step < MAX_RACE_STEPS; i++) stepRace(store.race)
    return !raceFinished(store.race, store.visible)
  })

  const store = holder.store
  const { race, surfaceId, lrScale, noisy, visible, speed } = store
  const { surface } = race
  const view = SURFACE_VIEW[surfaceId]
  const finished = raceFinished(race, visible)

  const rebuild = (patch: Partial<Pick<Store, 'surfaceId' | 'noisy'>> = {}) => {
    runner.pause()
    const next = { ...store, ...patch }
    holder.store = { ...next, race: createRace(next.surfaceId, next.lrScale, next.noisy) }
    runner.notify()
  }
  const setLrScale = (value: number) => {
    store.lrScale = value
    setRaceLrScale(race, value)
    runner.notify()
  }
  const toggleVisible = (name: OptimizerName, on: boolean) => {
    const next = new Set(store.visible)
    if (on) next.add(name)
    else next.delete(name)
    store.visible = next
    runner.notify()
  }
  const stepOnce = () => {
    for (let i = 0; i < STEP_BUTTON && race.step < MAX_RACE_STEPS; i++) stepRace(race)
    runner.notify()
  }

  const status = Object.fromEntries(race.racers.map((r) => [r.name, racerStatus(race, r)])) as Record<OptimizerName, RacerStatus>
  const info: RaceInfo = { race, surfaceId, lrScale, noisy, visible, status }
  const shown = race.racers.filter((r) => visible.has(r.name))
  const aspect = Math.min(1.8, Math.max(1.3, (surface.xDomain[1] - surface.xDomain[0]) / (surface.yDomain[1] - surface.yDomain[0])))

  return (
    <Playground
      title={title}
      description={`${description} Step moves ${STEP_BUTTON} steps at once.`}
      legend={[
        ...optimizers.map((name) => ({ label: RACER_STYLE[name].label, color: RACER_STYLE[name].color, shape: RACER_STYLE[name].shape })),
        { label: 'start', color: 'var(--foreground)', shape: 'ring' as const },
        { label: 'lowest point', color: 'var(--foreground)', shape: 'cross' as const },
        { label: 'lines of equal loss, shaded more where loss is higher', color: 'var(--viz-axis)', shape: 'line' as const },
      ]}
      readout={<Readout>{describeRace(race, visible, noisy)}</Readout>}
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={runner.isPlaying()}
            onPlayingChange={(playing) => (playing ? runner.play() : runner.pause())}
            onStep={stepOnce}
            onReset={() => rebuild()}
            step={race.step}
            finished={finished}
            speed={speed}
            onSpeedChange={(value) => {
              store.speed = value
              runner.notify()
            }}
          />
          {surfaces.length > 1 ? (
            <Segmented
              className="sm:col-span-2"
              label="Loss surface"
              value={surfaceId}
              options={surfaces.map((id) => ({ value: id, label: SURFACE_SHORT[id] }))}
              onChange={(id) => rebuild({ surfaceId: id })}
            />
          ) : null}
          <ParamSlider
            label="Learning rate multiplier"
            description="Scales every optimizer's own starting learning rate. Each one has a rate that suits this surface at 1×."
            value={lrScale}
            min={0.25}
            max={4}
            step={0.05}
            format={(v) => `${v.toFixed(2)}×`}
            valueText={(v) =>
              `${v.toFixed(2)} times the suggested rate, ${v < 0.6 ? 'much smaller steps' : v < 1.4 ? 'the suggested steps' : v < 2.5 ? 'bigger steps' : 'very big steps'}`
            }
            onChange={setLrScale}
          />
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">Show these optimizers</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {optimizers.map((name) => (
                <label key={name} htmlFor={`${groupId}-${name}`} className="flex min-h-8 cursor-pointer items-center gap-2 text-sm">
                  <input
                    id={`${groupId}-${name}`}
                    type="checkbox"
                    checked={visible.has(name)}
                    onChange={(event) => toggleVisible(name, event.target.checked)}
                    className="accent-primary size-4"
                  />
                  <Swatch name={name} />
                  {RACER_STYLE[name].label}
                </label>
              ))}
            </div>
          </fieldset>
          {showNoise ? (
            <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
              <label htmlFor={`${groupId}-noise`} className="flex min-h-8 cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  id={`${groupId}-noise`}
                  type="checkbox"
                  checked={noisy}
                  onChange={(event) => rebuild({ noisy: event.target.checked })}
                  className="accent-primary size-4"
                />
                Noisy gradients
              </label>
              <p className="text-muted-foreground text-sm/relaxed">
                Adds a little random noise to every gradient, like measuring it on a small mini-batch. Turning it on or off restarts the race.
              </p>
            </div>
          ) : null}
        </>
      }
      footer={<TryThis goals={goals(info)} />}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-muted-foreground text-sm/relaxed">
            <span className="text-foreground font-medium">{surface.label}.</span> {surface.description}
          </p>
          <Plot
            label={`${surface.label} seen from above, with the paths of ${joinNames(shown.map((r) => RACER_STYLE[r.name].label)) || 'no optimizers'}`}
            description={describeRace(race, visible, noisy)}
            xDomain={surface.xDomain}
            yDomain={surface.yDomain}
            xLabel="weight 1"
            yLabel="weight 2"
            aspectRatio={aspect}
            minHeight={240}
            maxHeight={400}
          >
            {({ x, y, clipPath, margin, innerWidth }) => {
              const line = d3
                .line<[number, number]>()
                .x((p) => x(p[0]))
                .y((p) => y(p[1]))
              return (
                <>
                  <SurfaceBackground surface={surface} levels={view.levels} />
                  <DataPoint x={surface.minimum[0]} y={surface.minimum[1]} shape="cross" color="var(--foreground)" radius={7} title="Lowest point" />
                  <DataPoint x={surface.start[0]} y={surface.start[1]} hollow color="var(--foreground)" radius={6} title="Start" />
                  {shown.map((racer) => (
                    <RacerLayer
                      key={racer.name}
                      racer={racer}
                      surface={surface}
                      path={line(racer.trail) ?? ''}
                      clipPath={clipPath}
                      px={x}
                      py={y}
                      left={margin.left}
                      width={innerWidth}
                      diverged={racer.diverged}
                    />
                  ))}
                </>
              )
            }}
          </Plot>
        </div>
        <RaceLossChart race={race} visible={visible} />
      </div>
    </Playground>
  )
}

const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v))

/** Vertical offset of each label, so labels from racers at the same spot stack instead of overlapping. */
const LABEL_DY: Record<OptimizerName, number> = { sgd: -24, momentum: -10, rmsprop: 4, adam: 18 }

function RacerLayer({
  racer,
  surface,
  path,
  clipPath,
  px,
  py,
  left,
  width,
  diverged,
}: {
  racer: Racer
  surface: LossSurface
  path: string
  clipPath: string
  px: d3.ScaleLinear<number, number>
  py: d3.ScaleLinear<number, number>
  left: number
  width: number
  diverged: boolean
}) {
  const style = RACER_STYLE[racer.name]
  const head = racer.trail[racer.trail.length - 1]
  const hx = px(clamp(head[0], surface.xDomain))
  const hy = py(clamp(head[1], surface.yDomain))
  // Keep labels inside the plot: flip to the other side near the right edge.
  const dy = LABEL_DY[racer.name]
  const side = hx - left > width * 0.6 ? -1 : 1
  const marks = racer.trail.filter((_, i) => i > 0 && i % 25 === 0 && i < racer.trail.length - 1)

  return (
    <g aria-hidden="true">
      <path d={path} fill="none" stroke={style.color} strokeWidth={2} strokeOpacity={0.85} strokeLinejoin="round" clipPath={clipPath} />
      <g clipPath={clipPath}>
        {marks.map((p, i) => (
          <path
            key={i}
            d={markerPath(style.shape, 3)}
            transform={`translate(${px(p[0])}, ${py(p[1])})`}
            fill={style.color}
            stroke="var(--background)"
            strokeWidth={1}
          />
        ))}
      </g>
      <path
        d={markerPath(style.shape, 7)}
        transform={`translate(${hx}, ${hy})`}
        fill={style.color}
        stroke="var(--background)"
        strokeWidth={1.75}
      />
      <text
        x={hx + side * 10}
        y={hy + dy}
        textAnchor={side < 0 ? 'end' : 'start'}
        className="fill-foreground text-[11px] font-medium"
        stroke="var(--background)"
        strokeWidth={3}
        paintOrder="stroke"
      >
        {style.label}
        {diverged ? ' (blew up)' : ''}
      </text>
    </g>
  )
}
