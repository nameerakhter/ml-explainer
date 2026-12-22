import { useState } from 'react'

import GridWorld, { describeSquare } from './grid-world'

import { Playground, Readout } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { LossChart, ParamSlider, StepControls } from '@/components/viz'
import {
  ACTIONS,
  ACTION_NAMES,
  createTrainer,
  DEFAULT_PARAMS,
  greedyPath,
  SHORTEST_PATH,
  START,
  trainEpisodes,
  trainStep,
  type QParams,
  type Trainer,
} from '@/lib/ml/reinforcement'
import { TryThis, useRafRunner, type TryThisGoal } from '@/routes/_app/perceptron/-components/kit'

const SEED = 1
const MAX_EPISODES = 500
const BATCH = 50
/** Moves per second for each notch of the speed slider. */
const SPEEDS = [2, 5, 15, 50, 200, 1000]

const fmt = (v: number) => v.toFixed(2)

function describeProgress(trainer: Trainer) {
  if (trainer.totalMoves === 0) {
    return 'The agent knows nothing yet. Every number in its table is 0. Press Play.'
  }
  const episodes = trainer.returns.length
  const recent = trainer.outcomes.slice(-20)
  const goals = recent.filter((o) => o === 'goal').length
  const path = greedyPath(trainer.q)
  const arrows = path.reachesGoal
    ? `Following the arrows from the start now reaches the goal in ${path.states.length - 1} moves.`
    : 'Following the arrows from the start does not reach the goal yet.'
  const record =
    episodes === 0
      ? 'It has not finished an episode yet.'
      : `It finished ${episodes} ${episodes === 1 ? 'episode' : 'episodes'} and reached the goal in ${goals} of the last ${recent.length}.`
  return `${record} ${arrows}`
}

function LastUpdate({ trainer, params }: { trainer: Trainer; params: QParams }) {
  const u = trainer.last
  if (!u) return null
  return (
    <p className="text-muted-foreground tabular text-sm/relaxed">
      Last move: <strong>{ACTION_NAMES[u.action]}</strong> from {describeSquare(u.state)}
      {u.explored ? ' (a random, exploring move)' : ''}. Target = {fmt(u.reward)} + {fmt(params.gamma)} ×{' '}
      {fmt(u.nextBest)} = {fmt(u.target)}. Q went {fmt(u.oldQ)} → {fmt(u.newQ)}.
    </p>
  )
}

type Store = { trainer: Trainer; params: QParams; speed: number; selected: number; carry: number; last: number }

const newStore = (): Store => ({
  trainer: createTrainer(SEED),
  params: DEFAULT_PARAMS,
  speed: 2,
  selected: START,
  carry: 0,
  last: 0,
})

/**
 * Tabular Q-learning, live. `watch` shows one number per square; `table` shows all four
 * Q-values and lets the reader change α, γ and ε.
 */
export default function QLab({ variant }: { variant: 'watch' | 'table' }) {
  // The rAF runner captures `tick` once, so the store is mutable and lives in state.
  const [store] = useState(newStore)
  const runner = useRafRunner(() => {
    const now = performance.now()
    store.carry += (SPEEDS[store.speed] * Math.min(100, now - store.last)) / 1000
    store.last = now
    if (store.carry < 1) return 'idle'
    while (store.carry >= 1 && store.trainer.returns.length < MAX_EPISODES) {
      trainStep(store.trainer, store.params)
      store.carry -= 1
    }
    return store.trainer.returns.length < MAX_EPISODES
  })

  const { trainer, params, speed, selected } = store
  const table = variant === 'table'
  const finished = trainer.returns.length >= MAX_EPISODES
  const path = greedyPath(trainer.q)

  const restart = (patch: Partial<QParams> = {}) => {
    runner.pause()
    store.params = { ...store.params, ...patch }
    store.trainer = createTrainer(SEED)
    runner.notify()
  }

  const goals: TryThisGoal[] = table
    ? [
        {
          id: 'short-sighted',
          label: 'Set the discount γ to 0.5 and train 50 episodes. The value at the start turns negative.',
          done: params.gamma === 0.5 && trainer.returns.length >= 50,
        },
        {
          id: 'slow',
          label: 'Set the learning rate α to 0.1 and train only 50 episodes. Compare the numbers with α = 0.5.',
          done: params.alpha === 0.1 && trainer.returns.length >= 50,
        },
        {
          id: 'random',
          label: 'Set ε to 1 (every move random) and train 200 episodes. Do the arrows still find the goal?',
          done: params.epsilon === 1 && trainer.returns.length >= 200 && path.reachesGoal,
        },
      ]
    : [
        { id: 'first', label: 'Watch the agent finish 5 episodes.', done: trainer.returns.length >= 5 },
        {
          id: 'best',
          label: `Train until the arrows lead to the goal in ${SHORTEST_PATH} moves.`,
          done: path.reachesGoal && path.states.length - 1 === SHORTEST_PATH,
        },
      ]

  return (
    <Playground
      title={table ? 'Open the Q-table' : 'Watch the agent learn'}
      description={
        table
          ? 'Each square is split into four moves. Click a square to read its row of the table. Moving a slider starts over.'
          : 'Press Step to make one move, or Play to let it run. Each square shows its best Q-value.'
      }
      legend={[
        { label: 'agent', color: 'var(--viz-model)' },
        { label: 'good value', color: 'var(--success)', shape: 'square' },
        { label: 'bad value', color: 'var(--destructive)', shape: 'square' },
        { label: 'arrow: best move known', color: 'var(--foreground)', shape: 'triangle' },
      ]}
      readout={
        <Readout>
          <p>{describeProgress(trainer)}</p>
          <LastUpdate trainer={trainer} params={params} />
        </Readout>
      }
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <StepControls
              playing={runner.isPlaying()}
              onPlayingChange={(playing) => {
                store.last = performance.now()
                store.carry = 0
                if (playing) runner.play()
                else runner.pause()
              }}
              onStep={() => {
                trainStep(trainer, params)
                runner.notify()
              }}
              onReset={() => restart()}
              finished={finished}
            />
            <Button
              size="lg"
              variant="secondary"
              disabled={runner.isPlaying() || finished}
              onClick={() => {
                trainEpisodes(trainer, params, Math.min(BATCH, MAX_EPISODES - trainer.returns.length))
                runner.notify()
              }}
            >
              Train {BATCH} episodes
            </Button>
          </div>
          <ParamSlider
            label="Speed"
            value={speed}
            min={0}
            max={SPEEDS.length - 1}
            step={1}
            format={(v) => `${SPEEDS[v]} moves/s`}
            onChange={(v) => {
              store.speed = v
              runner.notify()
            }}
          />
          {table ? (
            <>
              <ParamSlider
                label="Learning rate α"
                description="How far each new result moves the old number."
                value={params.alpha}
                min={0.1}
                max={1}
                step={0.1}
                onChange={(alpha) => restart({ alpha })}
              />
              <ParamSlider
                label="Discount γ"
                description="How much a reward one move later is worth today."
                value={params.gamma}
                min={0}
                max={1}
                step={0.05}
                onChange={(gamma) => restart({ gamma })}
              />
              <ParamSlider
                label="Exploration ε"
                description="Chance of a random move."
                value={params.epsilon}
                min={0}
                max={1}
                step={0.05}
                onChange={(epsilon) => restart({ epsilon })}
              />
            </>
          ) : null}
        </>
      }
      footer={<TryThis goals={goals} />}
    >
      <GridWorld
        label={table ? 'Q-table drawn over the maze' : 'Best value and best move of each square'}
        agent={trainer.state}
        q={trainer.q}
        view={table ? 'actions' : 'value'}
        selected={table ? selected : undefined}
        onSelect={
          table
            ? (state) => {
                store.selected = state
                runner.notify()
              }
            : undefined
        }
      />
      {table ? (
        <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={`Q-values at ${describeSquare(selected)}`}>
          <p className="col-span-full text-sm font-medium">Table row for {describeSquare(selected)}</p>
          {ACTIONS.map((a) => (
            <div key={a} className="bg-muted/60 rounded-lg px-3 py-2">
              <dt className="text-muted-foreground text-xs">{ACTION_NAMES[a]}</dt>
              <dd className="tabular font-semibold">{fmt(trainer.q[selected][a])}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {trainer.returns.length > 1 ? (
        <LossChart
          className="mt-5"
          label="Total reward in each episode"
          values={trainer.returns.slice()}
          yDomain={[-20, 10]}
          format={(v) => v.toFixed(1)}
          color="var(--viz-model)"
        />
      ) : null}
    </Playground>
  )
}
