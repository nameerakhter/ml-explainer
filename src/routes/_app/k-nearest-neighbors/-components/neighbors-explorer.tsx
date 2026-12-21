import { useState } from 'react'

import { PET_COLORS, PET_LEGEND, PetScatter, petToPoint } from '../../-supervised-shared/pet-scatter'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ParamSlider } from '@/components/viz'
import { PET_CLASSES, PET_RANGES, PETS } from '@/lib/ml/datasets/pets'
import { type DistanceScale, nearestNeighbors, vote } from '@/lib/ml/knn'

const POINTS = PETS.map(petToPoint)
const START = { weight: 6.4, height: 27 }

/** Each feature divided by its range, so 1 kg and 1 cm do not count the same. */
export const SCALED: DistanceScale = {
  x: PET_RANGES.weight.max - PET_RANGES.weight.min,
  y: PET_RANGES.height.max - PET_RANGES.height.min,
}
const RAW: DistanceScale = { x: 1, y: 1 }

/** Click to place a mystery animal; its k nearest neighbors vote. */
export default function NeighborsExplorer() {
  const [mystery, setMystery] = useState(START)
  const [k, setK] = useState(3)
  const [rawUnits, setRawUnits] = useState(false)

  const scale = rawUnits ? RAW : SCALED
  const query = { x: mystery.weight, y: mystery.height }
  const neighbors = nearestNeighbors(POINTS, query, k, scale)
  const result = vote(neighbors)
  const predictionAtK1 = vote(nearestNeighbors(POINTS, query, 1, scale)).label
  const cats = result.votes.get(0) ?? 0
  const dogs = result.votes.get(1) ?? 0
  const radius = neighbors[neighbors.length - 1].distance
  const winner = PET_CLASSES[result.label]

  const move = (dWeight: number, dHeight: number) =>
    setMystery((m) => ({
      weight: Math.min(PET_RANGES.weight.max, Math.max(PET_RANGES.weight.min, m.weight + dWeight)),
      height: Math.min(PET_RANGES.height.max, Math.max(PET_RANGES.height.min, m.height + dHeight)),
    }))

  return (
    <Playground
      title="Ask the neighbors"
      description="Click or tap anywhere to place a mystery animal. Its k nearest neighbors vote: cat or dog?"
      legend={[
        ...PET_LEGEND,
        { label: 'Mystery animal', color: 'var(--foreground)', shape: 'diamond' },
        { label: 'Search area', color: 'var(--viz-highlight)', shape: 'dashed' },
      ]}
      onReset={() => {
        setMystery(START)
        setK(3)
        setRawUnits(false)
      }}
      readout={
        <Readout>
          <p>
            The mystery animal weighs <Value>{mystery.weight.toFixed(1)} kg</Value> and is{' '}
            <Value>{mystery.height.toFixed(1)} cm</Value> tall. Its {k} nearest{' '}
            {k === 1 ? 'neighbor is' : 'neighbors are'} {cats} {cats === 1 ? 'cat' : 'cats'} and {dogs}{' '}
            {dogs === 1 ? 'dog' : 'dogs'}, so the model says <strong>{winner}</strong> (
            {Math.round(result.confidence * 100)}% of the votes).
            {cats === dogs ? ' It is a tie, so the single closest neighbor decides.' : ''}
            {rawUnits
              ? ' Distances now use raw kg and cm: 1 cm counts as much as 1 kg, so height gets much more say than weight. Notice the search area is now a wide, flat ellipse: it reaches only a short way up and down.'
              : ''}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="k (how many neighbors vote)"
            description="More neighbors means a smoother, less jumpy answer."
            value={k}
            min={1}
            max={15}
            step={1}
            onChange={setK}
            valueText={(v) => `k equals ${v}`}
          />
          <div className="flex items-center gap-2 self-end pb-1">
            <Checkbox id="raw-units" checked={rawUnits} onCheckedChange={(checked) => setRawUnits(checked === true)} />
            <Label htmlFor="raw-units" className="text-sm">
              Measure in raw kg and cm
            </Label>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={k >= 3 && result.label !== predictionAtK1}>
            Find a spot where k = 1 and your current k (3 or more) give different answers.
          </TryThis>
          <TryThis done={k >= 4 && Math.abs(cats - dogs) <= 1}>
            Set k to 4 or more and find a spot where the vote is almost a tie.
          </TryThis>
          <TryThis done={rawUnits}>Tick “Measure in raw kg and cm” and watch the neighbors change shape.</TryThis>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
        <PetScatter
          label={`Cats and dogs by weight and height. Mystery animal at ${mystery.weight.toFixed(1)} kg and ${mystery.height.toFixed(1)} cm. ${k} nearest: ${cats} cat(s), ${dogs} dog(s). Prediction: ${winner}. Click to move it, or use arrow keys.`}
          pets={PETS}
          onPick={setMystery}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 2 : 0.5
            const moves: Record<string, [number, number]> = {
              ArrowLeft: [-step, 0],
              ArrowRight: [step, 0],
              ArrowUp: [0, step],
              ArrowDown: [0, -step],
            }
            const delta = moves[event.key]
            if (delta) {
              event.preventDefault()
              move(...delta)
            }
          }}
          markerProps={(_, index) => ({ highlighted: neighbors.some((n) => n.index === index) })}
          background={(plot) => (
            <ellipse
              cx={plot.x(mystery.weight)}
              cy={plot.y(mystery.height)}
              rx={Math.abs(plot.x(radius * scale.x) - plot.x(0))}
              ry={Math.abs(plot.y(PET_RANGES.height.min + radius * scale.y) - plot.y(PET_RANGES.height.min))}
              fill="var(--viz-highlight)"
              fillOpacity={0.08}
              stroke="var(--viz-highlight)"
              strokeWidth={1.5}
              strokeDasharray="5 4"
              aria-hidden="true"
            />
          )}
        >
          {(plot) => (
            <g aria-hidden="true" pointerEvents="none">
              {neighbors.map((n) => (
                <line
                  key={n.index}
                  x1={plot.x(mystery.weight)}
                  y1={plot.y(mystery.height)}
                  x2={plot.x(n.point.x)}
                  y2={plot.y(n.point.y)}
                  stroke={PET_COLORS[n.point.label === 1 ? 1 : 0]}
                  strokeWidth={1.5}
                  strokeOpacity={0.8}
                />
              ))}
              <MysteryMarker
                x={plot.x(mystery.weight)}
                y={plot.y(mystery.height)}
                size={10}
                color={PET_COLORS[result.label === 1 ? 1 : 0]}
              />
            </g>
          )}
        </PetScatter>

        <VoteBar cats={cats} dogs={dogs} />
      </div>
    </Playground>
  )
}

function VoteBar({ cats, dogs }: { cats: number; dogs: number }) {
  const total = cats + dogs
  return (
    <div aria-hidden className="grid gap-1">
      <div className="flex h-3 overflow-hidden rounded-full">
        <div style={{ width: `${(cats / total) * 100}%`, background: PET_COLORS[0] }} />
        <div style={{ width: `${(dogs / total) * 100}%`, background: PET_COLORS[1] }} />
      </div>
      <div className="text-muted-foreground flex justify-between font-mono text-xs">
        <span>● cats {cats}</span>
        <span>dogs {dogs} ▲</span>
      </div>
    </div>
  )
}

function MysteryMarker({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <path
      d={`M${x},${y - size} L${x + size},${y} L${x},${y + size} L${x - size},${y} Z`}
      fill={color}
      stroke="var(--foreground)"
      strokeWidth={2}
    />
  )
}
