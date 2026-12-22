import { useMemo, useState } from 'react'

import { Playground, Readout } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider } from '@/components/viz'
import {
  agentPull,
  averageWins,
  BEST_MACHINE,
  createBandit,
  estimate,
  MACHINE_NAMES,
  MACHINE_ODDS,
  pull,
  type Bandit,
} from '@/lib/ml/reinforcement'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

const SEED = 2

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

function describeBandit(bandit: Bandit) {
  const total = sum(bandit.pulls)
  if (!bandit.last) return 'Three machines pay 1 coin or nothing. You do not know which pays most often. Pull one.'
  const { arm, won, explored } = bandit.last
  return `${explored ? 'Exploring: machine' : 'Machine'} ${MACHINE_NAMES[arm]} ${won ? 'paid 1 coin' : 'paid nothing'}. Total: ${sum(bandit.wins)} coins from ${total} pulls.`
}

export default function BanditDemo() {
  // Pulls mutate the bandit, so a version counter triggers the re-render.
  const [store] = useState(() => ({ bandit: createBandit(SEED) }))
  const [, setVersion] = useState(0)
  const [epsilon, setEpsilon] = useState(0)
  const [reveal, setReveal] = useState(false)
  const { bandit } = store
  const total = sum(bandit.pulls)
  const average = useMemo(() => averageWins(epsilon), [epsilon])

  const update = () => setVersion((v) => v + 1)
  const letAgent = (count: number) => {
    for (let i = 0; i < count; i++) agentPull(bandit, epsilon)
    update()
  }
  const reset = () => {
    store.bandit = createBandit(SEED)
    update()
  }

  return (
    <Playground
      title="Three slot machines"
      description="Pull by hand first. Then let the agent pull, and choose how often it explores."
      onReset={reset}
      readout={
        <Readout>
          <p>{describeBandit(bandit)}</p>
          <p>
            Over 500 repeated games of 100 pulls, this agent with ε = {epsilon.toFixed(2)} wins{' '}
            {average.toFixed(0)} coins on average. Always pulling the best machine would win about{' '}
            {(100 * MACHINE_ODDS[BEST_MACHINE]).toFixed(0)}.
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Exploration ε"
            description="Chance that the agent pulls a random machine."
            value={epsilon}
            min={0}
            max={1}
            step={0.05}
            onChange={setEpsilon}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button size="lg" onClick={() => letAgent(1)}>
              Agent: 1 pull
            </Button>
            <Button size="lg" variant="secondary" onClick={() => letAgent(100)}>
              Agent: 100 pulls
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setReveal((r) => !r)} aria-pressed={reveal}>
              {reveal ? 'Hide true odds' : 'Show true odds'}
            </Button>
          </div>
        </>
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'all',
              label: 'Pull each machine at least 5 times. Which one looks best?',
              done: bandit.pulls.every((n) => n >= 5),
            },
            {
              id: 'stuck',
              label: 'Press Reset. With ε = 0, run 100 agent pulls. Does it ever try every machine properly?',
              done: epsilon === 0 && total >= 100 && bandit.pulls.some((n) => n <= 1),
            },
            {
              id: 'found',
              label: 'Press Reset. With ε = 0.1 or more, let the agent pull until machine B has more than half of at least 100 pulls.',
              done: epsilon >= 0.1 && total >= 100 && bandit.pulls[BEST_MACHINE] > total / 2,
            },
          ]}
        />
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {MACHINE_NAMES.map((name, arm) => {
          const share = estimate(bandit, arm)
          return (
            <div key={name} className="flex flex-col gap-2 rounded-lg border p-3">
              <p className="font-display text-lg font-semibold">Machine {name}</p>
              <p className="text-muted-foreground tabular text-sm">
                {bandit.wins[arm]} wins in {bandit.pulls[arm]} pulls
              </p>
              <div className="bg-muted h-2 overflow-hidden rounded-full" aria-hidden="true">
                <div className="h-full" style={{ width: `${share * 100}%`, background: 'var(--viz-model)' }} />
              </div>
              <p className="tabular text-sm">
                Guess: {bandit.pulls[arm] === 0 ? 'no idea yet' : `${Math.round(share * 100)}% pay`}
              </p>
              {reveal ? (
                <p className="tabular text-sm font-medium">True odds: {Math.round(MACHINE_ODDS[arm] * 100)}%</p>
              ) : null}
              <Button
                variant="outline"
                onClick={() => {
                  pull(bandit, arm)
                  update()
                }}
              >
                Pull {name}
              </Button>
            </div>
          )
        })}
      </div>
    </Playground>
  )
}
