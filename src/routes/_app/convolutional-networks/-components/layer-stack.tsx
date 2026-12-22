import { useState } from 'react'

import { Playground, Readout, Stat, Value } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
import { describeStack, type LayerSpec } from '@/lib/ml/convolution'
import { cn } from '@/lib/utils'
import { TryThis } from '@/routes/_app/perceptron/-components/kit'

const SIDE = 28
const n = (v: number) => v.toLocaleString('en-US')

/** Conv → pool → conv → pool → dense on a 28 × 28 digit: shapes and learned numbers. */
export default function LayerStack() {
  const [first, setFirst] = useState(8)
  const [picked, setPicked] = useState(0)

  const specs: LayerSpec[] = [
    { kind: 'conv', kernels: first, size: 3 },
    { kind: 'pool', size: 2 },
    { kind: 'conv', kernels: 16, size: 3 },
    { kind: 'pool', size: 2 },
    { kind: 'dense', units: 10 },
  ]
  const layers = describeStack(SIDE, 1, specs)
  const total = layers.reduce((sum, layer) => sum + layer.parameters, 0)
  const flat = layers[3].side ** 2 * layers[3].channels

  const cards = [
    { name: 'Input', shape: `${SIDE} × ${SIDE} × 1`, note: `One gray picture of a handwritten digit: ${n(SIDE * SIDE)} pixels.` },
    ...layers.map((layer, i) => {
      const shape = layer.spec.kind === 'dense' ? `${layer.channels} scores` : `${layer.side} × ${layer.side} × ${layer.channels}`
      const names = ['Convolution + ReLU', 'Max pool 2 × 2', 'Convolution + ReLU', 'Max pool 2 × 2', 'Dense']
      const notes = [
        `${first} kernels of size 3 × 3 slide over the picture, so you get ${first} feature maps. Each shrinks from 28 to 26 wide.`,
        'Every 2 × 2 block becomes one number. Width and height halve. Nothing is learned.',
        `16 kernels of size 3 × 3 × ${first}: each looks at all ${first} maps at once and can combine edges into corners and curves.`,
        'Halve again. An odd width of 11 leaves one row and column over, and they are dropped.',
        `The ${layers[3].side} × ${layers[3].side} × ${layers[3].channels} block is flattened into ${n(flat)} numbers. Every one connects to each of 10 outputs, one per digit.`,
      ]
      return { name: names[i], shape, note: notes[i] }
    }),
  ]
  const layer = picked > 0 ? layers[picked - 1] : undefined

  return (
    <Playground
      title="Stack the layers"
      description="Press a layer to see what goes in and out, and how many numbers it has to learn."
      legend={[{ label: 'selected layer', color: 'var(--primary)', shape: 'square' }]}
      readout={
        <Readout>
          <p>{cards[picked].note}</p>
          {layer && layer.spec.kind !== 'dense' ? (
            <p>
              One number here depends on a <Value>{`${layer.receptiveField} × ${layer.receptiveField}`}</Value> patch of
              the input picture.
            </p>
          ) : null}
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Kernels in the first convolution"
            description="More kernels can find more patterns and cost more numbers."
            value={first}
            min={4}
            max={32}
            step={4}
            onChange={setFirst}
          />
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Learned here" value={n(layer?.parameters ?? 0)} />
            <Stat label="Learned in total" value={n(total)} />
          </div>
        </>
      }
      footer={
        <TryThis
          goals={[
            { id: 'free', label: 'Find a layer that learns nothing.', done: picked === 2 || picked === 4 },
            { id: 'most', label: 'Find the layer that learns the most numbers.', done: picked === 5 },
            { id: 'grow', label: 'Raise the first layer to 32 kernels and watch the total.', done: first === 32 },
          ]}
        />
      }
    >
      <ol className="flex flex-col gap-2">
        {cards.map((card, i) => (
          <li key={i} className="flex flex-col items-center gap-2">
            {i > 0 ? (
              <span aria-hidden="true" className="text-muted-foreground">
                ↓
              </span>
            ) : null}
            <button
              type="button"
              aria-pressed={picked === i}
              onClick={() => setPicked(i)}
              className={cn(
                'flex w-full max-w-sm cursor-pointer flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                picked === i ? 'border-primary bg-primary/10' : 'bg-background hover:bg-muted',
              )}
            >
              <span className="font-medium">{card.name}</span>
              <span className="tabular">{card.shape}</span>
            </button>
          </li>
        ))}
      </ol>
    </Playground>
  )
}
