import { useState } from 'react'

import SongMap, { SONG_LEGEND } from './song-map'
import { NEIGHBORS, percent, SONGS, TRUE_NEIGHBORS } from './songs'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
import { neighborsKept, runTsne } from '@/lib/ml/tsne'

const CHOICES = [2, 5, 10, 20, 30, 50, 80]
const START = CHOICES.indexOf(30)

export default function PerplexityExplorer() {
  const [index, setIndex] = useState(START)
  const [seen, setSeen] = useState({ tiny: false, big: false })
  // Each setting is computed once, the first time the reader picks it.
  const [cache] = useState(() => new Map<number, [number, number][]>())

  const perplexity = CHOICES[index]
  let map = cache.get(perplexity)
  if (!map) {
    map = runTsne(SONGS.data, perplexity, 1).y
    cache.set(perplexity, map)
  }
  const kept = neighborsKept(TRUE_NEIGHBORS, map)

  const change = (next: number) => {
    setIndex(next)
    setSeen((prev) => ({ tiny: prev.tiny || CHOICES[next] === 2, big: prev.big || CHOICES[next] === 80 }))
  }

  return (
    <Playground
      title="Turn the perplexity knob"
      description="Same songs, same random start. Only the perplexity changes. Each map is the finished result."
      legend={SONG_LEGEND}
      onReset={() => change(START)}
      readout={
        <Readout>
          <p>
            Perplexity <Value>{perplexity}</Value>: each song attends to roughly <Value>{perplexity}</Value> neighbors.
            This map keeps <Value>{percent(kept)}</Value> of the {NEIGHBORS} true nearest neighbors.
          </p>
          <p>
            {perplexity <= 2
              ? 'Each song sees almost nobody, so groups break into small islands that mean nothing.'
              : perplexity <= 10
                ? 'Local detail shows. The groups are loose.'
                : perplexity <= 50
                  ? 'Five compact groups. This is the usual range.'
                  : 'Each song attends to most of the others. Fine detail is lost, so fewer true neighbors survive.'}
          </p>
        </Readout>
      }
      controls={
        <ParamSlider
          className="sm:col-span-2"
          label="Perplexity"
          value={index}
          onChange={change}
          min={0}
          max={CHOICES.length - 1}
          step={1}
          format={(i) => String(CHOICES[i])}
          valueText={(i) => `Perplexity ${CHOICES[i]}`}
          description="Small values look very locally. Large values look more widely."
        />
      }
      footer={
        <>
          <TryThis done={seen.tiny}>Find the setting where one genre breaks into several false islands.</TryThis>
          <TryThis done={seen.big}>Push perplexity to the maximum. Does the share of true neighbors kept go up or down?</TryThis>
        </>
      }
    >
      <div className="mx-auto w-full max-w-md">
        <SongMap title={`t-SNE at perplexity ${perplexity}`} points={map} />
      </div>
    </Playground>
  )
}
