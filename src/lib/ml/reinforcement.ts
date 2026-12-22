/** Gridworld, tabular Q-learning and a slot-machine bandit. Pure and seeded: same seed, same run. */

import { createRng, type Rng } from './random'

export const GRID_SIZE = 5

export type Action = 0 | 1 | 2 | 3

export const ACTIONS: readonly Action[] = [0, 1, 2, 3]
export const ACTION_NAMES = ['up', 'right', 'down', 'left'] as const
export const ACTION_DELTAS: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]

const toState = (x: number, y: number) => y * GRID_SIZE + x
export const stateX = (state: number) => state % GRID_SIZE
export const stateY = (state: number) => Math.floor(state / GRID_SIZE)

export const START = toState(0, 4)
export const GOAL = toState(4, 0)
export const PIT = toState(4, 1)
export const WALLS: ReadonlySet<number> = new Set([
  toState(1, 1),
  toState(1, 2),
  toState(3, 2),
  toState(3, 3),
])

export const MOVE_REWARD = -0.1
export const GOAL_REWARD = 10
export const PIT_REWARD = -10
/** An episode is cut off after this many moves, so a lost agent cannot walk forever. */
export const MAX_EPISODE_MOVES = 100
/** Fewest moves from the start to the goal. */
export const SHORTEST_PATH = 8

export const isTerminal = (state: number) => state === GOAL || state === PIT

export type MoveResult = { state: number; reward: number; done: boolean; bumped: boolean }

/** One move in the world. Walls and the edge keep the agent where it is. */
export function move(state: number, action: Action): MoveResult {
  const [dx, dy] = ACTION_DELTAS[action]
  const x = stateX(state) + dx
  const y = stateY(state) + dy
  const inside = x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE
  const bumped = !inside || WALLS.has(toState(x, y))
  const next = bumped ? state : toState(x, y)
  const reward = next === GOAL ? GOAL_REWARD : next === PIT ? PIT_REWARD : MOVE_REWARD
  return { state: next, reward, done: isTerminal(next), bumped }
}

export type QParams = {
  /** Learning rate α. */
  alpha: number
  /** Discount factor γ. */
  gamma: number
  /** Chance of a random move. */
  epsilon: number
}

export const DEFAULT_PARAMS: QParams = { alpha: 0.5, gamma: 0.9, epsilon: 0.2 }

export type Update = {
  state: number
  action: Action
  reward: number
  oldQ: number
  /** Best Q-value of the next square, 0 if the episode ended. */
  nextBest: number
  target: number
  newQ: number
  explored: boolean
}

export type Trainer = {
  q: number[][]
  state: number
  episodeMoves: number
  episodeReward: number
  /** Total reward of each finished episode, oldest first. */
  returns: number[]
  /** How each finished episode ended. */
  outcomes: ('goal' | 'pit' | 'timeout')[]
  totalMoves: number
  last: Update | null
  rng: Rng
}

export function createTrainer(seed: number): Trainer {
  return {
    q: Array.from({ length: GRID_SIZE * GRID_SIZE }, () => [0, 0, 0, 0]),
    state: START,
    episodeMoves: 0,
    episodeReward: 0,
    returns: [],
    outcomes: [],
    totalMoves: 0,
    last: null,
    rng: createRng(seed),
  }
}

export const bestValue = (values: readonly number[]) => Math.max(...values)

export const bestActions = (values: readonly number[]): Action[] => {
  const best = bestValue(values)
  return ACTIONS.filter((a) => values[a] === best)
}

/** Epsilon-greedy: usually the best-known action (ties at random), sometimes a random one. */
function chooseAction(values: readonly number[], epsilon: number, rng: Rng) {
  if (rng() < epsilon) return { action: Math.floor(rng() * 4) as Action, explored: true }
  const best = bestActions(values)
  return { action: best[Math.floor(rng() * best.length)], explored: false }
}

/** One move of Q-learning. After a finished episode, the next call starts again from the start. */
export function trainStep(trainer: Trainer, { alpha, gamma, epsilon }: QParams): void {
  if (isTerminal(trainer.state) || trainer.episodeMoves >= MAX_EPISODE_MOVES) {
    trainer.state = START
    trainer.episodeMoves = 0
    trainer.episodeReward = 0
  }
  const state = trainer.state
  const { action, explored } = chooseAction(trainer.q[state], epsilon, trainer.rng)
  const result = move(state, action)
  const oldQ = trainer.q[state][action]
  const nextBest = result.done ? 0 : bestValue(trainer.q[result.state])
  const target = result.reward + gamma * nextBest
  const newQ = oldQ + alpha * (target - oldQ)
  trainer.q[state][action] = newQ

  trainer.state = result.state
  trainer.episodeMoves++
  trainer.totalMoves++
  trainer.episodeReward += result.reward
  trainer.last = { state, action, reward: result.reward, oldQ, nextBest, target, newQ, explored }

  if (result.done || trainer.episodeMoves >= MAX_EPISODE_MOVES) {
    trainer.returns.push(trainer.episodeReward)
    trainer.outcomes.push(result.state === GOAL ? 'goal' : result.state === PIT ? 'pit' : 'timeout')
  }
}

/** Train until `episodes` more episodes are finished. */
export function trainEpisodes(trainer: Trainer, params: QParams, episodes: number): void {
  const target = trainer.returns.length + episodes
  while (trainer.returns.length < target) trainStep(trainer, params)
}

export type GreedyPath = { states: number[]; reachesGoal: boolean }

/** Follow the best-known arrows from the start, with no exploring. Stops at a loop or an unknown square. */
export function greedyPath(q: readonly (readonly number[])[]): GreedyPath {
  const states = [START]
  const seen = new Set(states)
  let state = START
  while (!isTerminal(state)) {
    if (q[state].every((v) => v === 0)) break
    state = move(state, bestActions(q[state])[0]).state
    states.push(state)
    if (seen.has(state)) break
    seen.add(state)
  }
  return { states, reachesGoal: state === GOAL }
}

/* ---------- Slot machines (multi-armed bandit) ---------- */

/** Chance that each machine pays 1 coin. The reader does not see these until they ask. */
export const MACHINE_ODDS = [0.35, 0.7, 0.5] as const
export const MACHINE_NAMES = ['A', 'B', 'C'] as const
export const BEST_MACHINE = 1

export type Bandit = {
  pulls: number[]
  wins: number[]
  /** Result of the latest pull. */
  last: { arm: number; won: boolean; explored: boolean } | null
  rng: Rng
}

export function createBandit(seed: number): Bandit {
  return { pulls: [0, 0, 0], wins: [0, 0, 0], last: null, rng: createRng(seed) }
}

/** Share of wins seen on a machine so far. An untried machine counts as 0. */
export const estimate = (bandit: Bandit, arm: number) =>
  bandit.pulls[arm] === 0 ? 0 : bandit.wins[arm] / bandit.pulls[arm]

export function pull(bandit: Bandit, arm: number, explored = false): void {
  const won = bandit.rng() < MACHINE_ODDS[arm]
  bandit.pulls[arm]++
  if (won) bandit.wins[arm]++
  bandit.last = { arm, won, explored }
}

/** With chance epsilon pull a random machine, else the one with the best estimate (ties at random). */
export function agentPull(bandit: Bandit, epsilon: number): void {
  const explored = bandit.rng() < epsilon
  if (explored) {
    pull(bandit, Math.floor(bandit.rng() * MACHINE_ODDS.length), true)
    return
  }
  const estimates = MACHINE_ODDS.map((_, arm) => estimate(bandit, arm))
  const best = Math.max(...estimates)
  const tied = estimates.flatMap((value, arm) => (value === best ? [arm] : []))
  pull(bandit, tied[Math.floor(bandit.rng() * tied.length)])
}

/** Average coins won in `pulls` pulls, over many independent seeded games. */
export function averageWins(epsilon: number, pulls = 100, games = 500): number {
  let total = 0
  for (let game = 0; game < games; game++) {
    const bandit = createBandit(1000 + game)
    for (let i = 0; i < pulls; i++) agentPull(bandit, epsilon)
    total += bandit.wins.reduce((sum, w) => sum + w, 0)
  }
  return total / games
}
