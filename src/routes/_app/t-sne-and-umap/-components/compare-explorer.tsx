import { useState } from 'react'

import SongMap, { SONG_LEGEND } from './song-map'
import { NEIGHBORS, PCA_MAP, PCA_NEIGHBORS_KEPT, percent, SONGS, TRUE_NEIGHBORS } from './songs'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { StepControls } from '@/components/viz'
import { createTsne, EXAGGERATION_STEPS, klDivergence, neighborsKept, stepTsne, TSNE_ITERATIONS } from '@/lib/ml/tsne'
import { useRafRunner } from '@/routes/_app/perceptron/-components/kit'

const PERPLEXITY = 30
const STEPS_PER_FRAME = 3
const STEP_BUTTON = 10
const newRun = () => createTsne(SONGS.data, PERPLEXITY, 1)

function advance(store: { run: ReturnType<typeof newRun> }, steps: number) {
  for (let i = 0; i < steps && store.run.iteration < TSNE_ITERATIONS; i++) stepTsne(store.run)
}

export default function CompareExplorer() {
  const [store] = useState(() => ({ run: newRun() }))
  const runner = useRafRunner(() => {
    advance(store, STEPS_PER_FRAME)
    return store.run.iteration < TSNE_ITERATIONS
  })

  const { run } = store
  const finished = run.iteration >= TSNE_ITERATIONS
  const kept = neighborsKept(TRUE_NEIGHBORS, run.y)

  const reset = () => {
    runner.pause()
    store.run = newRun()
    runner.notify()
  }

  return (
    <Playground
      title="PCA against t-SNE"
      description="The same 120 songs, each with 10 numbers, drawn two ways. Press Play to let t-SNE arrange its map."
      legend={SONG_LEGEND}
      readout={
        <Readout>
          <p>
            PCA keeps <Value>{percent(PCA_NEIGHBORS_KEPT)}</Value> of each song’s {NEIGHBORS} nearest neighbors.
            t-SNE at step <Value>{run.iteration}</Value> keeps <Value>{percent(kept)}</Value>.
          </p>
          <p>
            {run.iteration === 0
              ? 'The t-SNE map starts as a tiny random blob.'
              : run.iteration < EXAGGERATION_STEPS
                ? 'First phase: neighbors pull extra hard, so groups gather.'
                : finished
                  ? 'Finished. Songs that were close in 10D are mostly close on the map.'
                  : 'Second phase: the groups settle and spread.'}{' '}
            Mismatch score: <Value>{klDivergence(run).toFixed(2)}</Value> (lower is better).
          </p>
        </Readout>
      }
      controls={
        <StepControls
          className="sm:col-span-2"
          playing={runner.isPlaying()}
          onPlayingChange={(playing) => (playing ? runner.play() : runner.pause())}
          onStep={() => {
            advance(store, STEP_BUTTON)
            runner.notify()
          }}
          onReset={reset}
          step={run.iteration}
          finished={finished}
        />
      }
      footer={
        <>
          <TryThis done={finished}>Run t-SNE to step {TSNE_ITERATIONS}. Watch the five groups separate.</TryThis>
          <TryThis done={run.iteration > 0 && kept > PCA_NEIGHBORS_KEPT + 0.1}>
            Beat PCA: keep at least 10 points more of the true neighbors.
          </TryThis>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <SongMap title="PCA (a straight shadow)" points={PCA_MAP} />
        <SongMap title="t-SNE (a neighbor map)" points={run.y} />
      </div>
    </Playground>
  )
}
