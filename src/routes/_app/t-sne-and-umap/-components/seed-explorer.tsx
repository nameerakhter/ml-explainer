import { useState } from 'react'

import SongMap, { SONG_LEGEND } from './song-map'
import { geometry, SONGS, TRUE_GEOMETRY } from './songs'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { runTsne, SONG_GROUPS } from '@/lib/ml/tsne'

const PERPLEXITIES = [10, 30]

function makeRun(seed: number, perplexity: number) {
  const map = runTsne(SONGS.data, perplexity, seed).y
  return { seed, perplexity, map, geometry: geometry(map) }
}

function initialState() {
  const first = makeRun(1, 30)
  return { run: first, nearest: [first.geometry.nearestToMetal] }
}

export default function SeedExplorer() {
  const [state, setState] = useState(initialState)
  const { run, nearest } = state

  const show = (seed: number, perplexity: number) => {
    const result = makeRun(seed, perplexity)
    setState((prev) => ({
      run: result,
      nearest: [...new Set([...prev.nearest, result.geometry.nearestToMetal])],
    }))
  }

  const rows = [
    {
      label: 'Jazz group width ÷ Lullaby group width',
      truth: TRUE_GEOMETRY.sizeRatio,
      map: run.geometry.sizeRatio,
    },
    {
      label: 'How many times farther Metal is than the others are from each other',
      truth: TRUE_GEOMETRY.metalRatio,
      map: run.geometry.metalRatio,
    },
  ]

  return (
    <Playground
      title="Run it again"
      description="A new seed gives t-SNE a new random start. Compare the map with the real 10D measurements."
      legend={SONG_LEGEND}
      onReset={() => setState(initialState())}
      readout={
        <Readout>
          <p>
            Seed <Value>{run.seed}</Value>, perplexity <Value>{run.perplexity}</Value>: on this map, the group closest to Metal is{' '}
            <strong>{SONG_GROUPS[run.geometry.nearestToMetal]}</strong>. In the real data, all four other groups are about
            equally far from Metal.
          </p>
        </Readout>
      }
      controls={
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <Button onClick={() => show(run.seed + 1, run.perplexity)}>Run again with a new seed</Button>
          <div role="group" aria-label="Perplexity" className="flex gap-2">
            {PERPLEXITIES.map((value) => (
              <Button
                key={value}
                variant={run.perplexity === value ? 'secondary' : 'outline'}
                aria-pressed={run.perplexity === value}
                onClick={() => show(run.seed, value)}
              >
                Perplexity {value}
              </Button>
            ))}
          </div>
        </div>
      }
      footer={
        <>
          <TryThis done={nearest.length >= 2}>Find a map where a different group looks closest to Metal.</TryThis>
          <TryThis done={run.geometry.metalRatio < 1.5}>
            Make Metal look about as close as any other group. Hint: change the perplexity.
          </TryThis>
        </>
      }
    >
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <SongMap title={`t-SNE, seed ${run.seed}`} points={run.map} />
        <dl className="flex flex-col gap-3">
          {rows.map((row) => (
            <div key={row.label} className="rounded-lg bg-muted/60 px-4 py-3">
              <dt className="text-sm text-muted-foreground">{row.label}</dt>
              <dd className="tabular flex flex-wrap gap-x-4 text-lg font-semibold">
                <span>Real: {row.truth.toFixed(1)}×</span>
                <span>Map: {row.map.toFixed(1)}×</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Playground>
  )
}
