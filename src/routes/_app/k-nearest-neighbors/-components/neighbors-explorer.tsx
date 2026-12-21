import { useState } from 'react'

import {
  CLASS_COLORS,
  Legend,
  ParamSlider,
  PetPlot,
  petToPoint,
  petX,
  petY,
  Readout,
  SWATCH,
  TryThis,
  TryThisList,
} from '../../-track-supervised'

import { InteractivePanel } from '@/components/ml-explainer'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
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
    <InteractivePanel
      title="Ask the neighbors"
      description="Click or tap anywhere to place a mystery animal. Its k nearest neighbors vote: cat or dog?"
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'Cat', swatch: SWATCH.class0 },
            { label: 'Dog', swatch: SWATCH.class1 },
            { label: 'Mystery animal', swatch: <MysteryMarker x={8} y={8} size={6} color="var(--foreground)" /> },
            { label: 'Search area', swatch: SWATCH.ring('var(--ml-accent)') },
          ]}
        />
        <PetPlot
          label={`Cats and dogs by weight and height. Mystery animal at ${mystery.weight.toFixed(1)} kg and ${mystery.height.toFixed(1)} cm. ${k} nearest: ${cats} cat(s), ${dogs} dog(s). Prediction: ${winner}. Use arrow keys to move it.`}
          pets={PETS}
          focusable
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
          background={
            <ellipse
              cx={petX(mystery.weight)}
              cy={petY(mystery.height)}
              rx={Math.abs(petX(radius * scale.x) - petX(0))}
              ry={Math.abs(petY(PET_RANGES.height.min + radius * scale.y) - petY(PET_RANGES.height.min))}
              fill="var(--ml-accent)"
              fillOpacity={0.06}
              stroke="var(--ml-accent)"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
          }
        >
          {neighbors.map((n) => (
            <line
              key={n.index}
              x1={petX(mystery.weight)}
              y1={petY(mystery.height)}
              x2={petX(n.point.x)}
              y2={petY(n.point.y)}
              stroke={CLASS_COLORS[n.point.label === 1 ? 1 : 0]}
              strokeWidth={1.5}
              strokeOpacity={0.8}
            />
          ))}
          <MysteryMarker
            x={petX(mystery.weight)}
            y={petY(mystery.height)}
            size={10}
            color={CLASS_COLORS[result.label === 1 ? 1 : 0]}
          />
        </PetPlot>

        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
          <ParamSlider
            label="k (how many neighbors vote)"
            value={k}
            min={1}
            max={15}
            step={1}
            onChange={setK}
            valueText={`k equals ${k}`}
          />
          <div className="flex items-center gap-2 pb-1">
            <Checkbox
              id="raw-units"
              checked={rawUnits}
              onCheckedChange={(checked) => setRawUnits(checked === true)}
            />
            <Label htmlFor="raw-units" className="text-sm">
              Measure in raw kg and cm
            </Label>
          </div>
        </div>

        <VoteBar cats={cats} dogs={dogs} />

        <Readout>
          The mystery animal weighs <strong className="font-mono">{mystery.weight.toFixed(1)} kg</strong> and is{' '}
          <strong className="font-mono">{mystery.height.toFixed(1)} cm</strong> tall. Its {k} nearest{' '}
          {k === 1 ? 'neighbor is' : 'neighbors are'} {cats} {cats === 1 ? 'cat' : 'cats'} and {dogs}{' '}
          {dogs === 1 ? 'dog' : 'dogs'}, so the model says <strong>{winner}</strong> ({Math.round(result.confidence * 100)}% of
          the votes).
          {cats === dogs ? ' It is a tie, so the single closest neighbor decides.' : ''}
          {rawUnits
            ? ' Distances now use raw kg and cm: 1 cm counts as much as 1 kg, so height gets much more say than weight. Notice the search area is now a wide, flat ellipse: it reaches only a short way up and down.'
            : ''}
        </Readout>

        <TryThisList>
          <TryThis done={k >= 3 && result.label !== predictionAtK1}>
            Find a spot where k = 1 and your current k (3 or more) give different answers.
          </TryThis>
          <TryThis done={k >= 4 && Math.abs(cats - dogs) <= 1}>Set k to 4 or more and find a spot where the vote is almost a tie.</TryThis>
          <TryThis done={rawUnits}>
            Tick “Measure in raw kg and cm” and watch the neighbors change shape.
          </TryThis>
        </TryThisList>
      </div>
    </InteractivePanel>
  )
}

function VoteBar({ cats, dogs }: { cats: number; dogs: number }) {
  const total = cats + dogs
  return (
    <div aria-hidden className="grid gap-1">
      <div className="flex h-3 overflow-hidden rounded-full">
        <div style={{ width: `${(cats / total) * 100}%`, background: CLASS_COLORS[0] }} />
        <div style={{ width: `${(dogs / total) * 100}%`, background: CLASS_COLORS[1] }} />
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
