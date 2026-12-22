import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from 'lucide-react'
import { useState } from 'react'

import GridWorld, { describeSquare } from './grid-world'

import { Playground, Readout, Stat } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ACTION_NAMES, GOAL, move, SHORTEST_PATH, START, type Action } from '@/lib/ml/reinforcement'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

const INITIAL = { state: START, score: 0, moves: 0, done: false, message: '' }

const KEYS: Record<string, Action> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }
const ICONS = [ArrowUpIcon, ArrowRightIcon, ArrowDownIcon, ArrowLeftIcon]
const PLACE: Record<Action, string> = {
  0: 'col-start-2 row-start-1',
  3: 'col-start-1 row-start-2',
  2: 'col-start-2 row-start-2',
  1: 'col-start-3 row-start-2',
}

const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}`

export default function HandPlay() {
  const [game, setGame] = useState(INITIAL)

  const act = (action: Action) => {
    setGame((g) => {
      if (g.done) return g
      const result = move(g.state, action)
      const outcome = result.bumped
        ? 'You bumped into a wall and stayed put.'
        : result.state === GOAL
          ? 'You reached the goal!'
          : result.done
            ? 'You fell into the pit.'
            : `You moved ${ACTION_NAMES[action]}.`
      return {
        state: result.state,
        score: g.score + result.reward,
        moves: g.moves + 1,
        done: result.done,
        message: `${outcome} Reward ${signed(result.reward)}.`,
      }
    })
  }

  const atGoal = game.state === GOAL

  return (
    <Playground
      title="You are the agent"
      description="Use the arrow buttons, or click the grid and use your arrow keys."
      onReset={() => setGame(INITIAL)}
      legend={[
        { label: 'the agent (you)', color: 'var(--viz-model)' },
        { label: 'wall', color: 'var(--muted-foreground)', shape: 'square' },
        { label: 'goal', color: 'var(--success)', shape: 'square' },
        { label: 'pit', color: 'var(--destructive)', shape: 'square' },
      ]}
      readout={
        <Readout>
          <p>
            {game.moves === 0
              ? 'You start in the bottom-left corner. Find the star.'
              : `${game.message} You are at ${describeSquare(game.state)}.`}
            {game.done ? ' The episode is over. Press Reset to play again.' : ''}
          </p>
        </Readout>
      }
      footer={
        <TryThis
          goals={[
            { id: 'goal', label: 'Reach the goal.', done: atGoal },
            { id: 'pit', label: 'Fall into the pit, to feel a −10 reward.', done: game.done && !atGoal },
            {
              id: 'short',
              label: `Reach the goal in ${SHORTEST_PATH} moves. What score do you get?`,
              done: atGoal && game.moves === SHORTEST_PATH,
            },
          ]}
        />
      }
    >
      <div
        tabIndex={0}
        role="application"
        aria-label="Gridworld. Move with the arrow keys."
        onKeyDown={(event) => {
          const action = KEYS[event.key]
          if (action === undefined) return
          event.preventDefault()
          act(action)
        }}
        className="focus-visible:ring-ring/50 rounded-lg outline-none focus-visible:ring-3"
      >
        <GridWorld label="The maze, seen from above" agent={game.state} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
        <div className="grid grid-cols-3 gap-2">
          {([0, 3, 2, 1] as Action[]).map((action) => {
            const Icon = ICONS[action]
            return (
              <Button
                key={action}
                variant="outline"
                size="lg"
                className={PLACE[action]}
                disabled={game.done}
                onClick={() => act(action)}
                aria-label={`Move ${ACTION_NAMES[action]}`}
              >
                <Icon />
              </Button>
            )
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Total reward" value={signed(game.score)} />
          <Stat label="Moves" value={game.moves} />
        </div>
      </div>
    </Playground>
  )
}
