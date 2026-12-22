import { ArrowDownIcon, ArrowRightIcon } from 'lucide-react'
import { useState } from 'react'

import { IconPicker } from './icon-picker'
import { PixelGrid } from './pixel-grid'
import { useTrained } from './use-trained'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
import { CODE_SIZES, getBottleneckModels, meanSquaredError, run } from '@/lib/ml/autoencoder'
import { TRAINING_ICONS, UNSEEN_ICON } from '@/lib/ml/datasets/pixel-icons'
import { pca, project, reconstruct } from '@/lib/ml/pca'

const ICONS = [...TRAINING_ICONS, UNSEEN_ICON]

const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

/** Networks for every code size, plus PCA's score on the same pictures. */
function train() {
  const pictures = TRAINING_ICONS.map((icon) => icon.pixels)
  const directions = pca(pictures)
  const pcaError = CODE_SIZES.map((k) => {
    const top = directions.components.slice(0, k)
    const rebuilt = reconstruct(project(pictures, directions.mean, top), directions.mean, top)
    return average(pictures.map((p, i) => meanSquaredError(p, rebuilt[i])))
  })
  return { models: getBottleneckModels(), pcaError }
}

export default function BottleneckExplorer() {
  const trained = useTrained(train)
  const [iconId, setIconId] = useState('plus')
  const [sizeIndex, setSizeIndex] = useState(0)

  const icon = ICONS.find((i) => i.id === iconId) ?? ICONS[0]
  const size = CODE_SIZES[sizeIndex]
  const net = trained?.models[size]
  const result = net ? run(net, icon.pixels) : null
  const error = result ? meanSquaredError(icon.pixels, result.output) : null
  const rebuilt = net ? TRAINING_ICONS.map((i) => run(net, i.pixels).output) : null
  const averageError = rebuilt
    ? average(TRAINING_ICONS.map((i, k) => meanSquaredError(i.pixels, rebuilt[k])))
    : null
  const unseen = icon.id === UNSEEN_ICON.id

  return (
    <Playground
      title="Squeeze a picture through the bottleneck"
      description="Pick a picture, then choose how many numbers the network may use to describe it."
      onReset={() => {
        setIconId('plus')
        setSizeIndex(0)
      }}
      readout={
        <Readout>
          {result && error !== null && averageError !== null && trained ? (
            <>
              <p>
                With <Value>{size}</Value> {size === 1 ? 'number' : 'numbers'}, this {unseen ? 'new ' : ''}
                picture comes back with an error (MSE) of <Value>{error.toFixed(3)}</Value>.{' '}
                {describe(error)}
              </p>
              <p>
                Average over the 12 training pictures: <Value>{averageError.toFixed(3)}</Value>. PCA with{' '}
                {size} {size === 1 ? 'number' : 'numbers'} scores{' '}
                <Value>{trained.pcaError[sizeIndex].toFixed(3)}</Value>.
              </p>
            </>
          ) : (
            <p>Training four tiny networks in your browser…</p>
          )}
        </Readout>
      }
      controls={
        <ParamSlider
          label="Code size"
          value={sizeIndex}
          onChange={setSizeIndex}
          min={0}
          max={CODE_SIZES.length - 1}
          step={1}
          format={(i) => String(CODE_SIZES[i])}
          valueText={(i) => `${CODE_SIZES[i]} numbers in the code`}
          description="How many numbers fit through the middle. Each size is a separately trained network."
        />
      }
      footer={
        <>
          <TryThis done={averageError !== null && averageError < 0.01}>
            Find the smallest code that gets the average error below 0.01.
          </TryThis>
          <TryThis done={unseen && size === 8 && error !== null && error > 0.05}>
            Give the biggest network the heart, a picture it has never seen.
          </TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <IconPicker label="Input picture" icons={ICONS} selected={iconId} onSelect={setIconId} />
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <Stage title="Input" note="64 numbers">
            <PixelGrid pixels={icon.pixels} label={`Input: ${icon.name}`} className="size-28" />
          </Stage>
          <Arrow label="encoder" />
          <Stage title="Code" note={`${size} ${size === 1 ? 'number' : 'numbers'}`}>
            <CodeBars code={result?.code ?? new Array<number>(size).fill(0)} />
          </Stage>
          <Arrow label="decoder" />
          <Stage title="Output" note="64 numbers">
            <PixelGrid
              pixels={result?.output ?? new Array<number>(64).fill(0)}
              label="Output: the rebuilt picture"
              className="size-28"
            />
          </Stage>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">All 12 training pictures, rebuilt with this code size:</p>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {TRAINING_ICONS.map((i, k) => (
              <PixelGrid
                key={i.id}
                pixels={rebuilt?.[k] ?? new Array<number>(64).fill(0)}
                label={`Rebuilt ${i.name}`}
                className="w-full"
              />
            ))}
          </div>
        </div>
      </div>
    </Playground>
  )
}

function describe(error: number) {
  if (error < 0.005) return 'It looks the same as the input.'
  if (error < 0.05) return 'You can still recognise it.'
  return 'A lot got lost.'
}

function Stage({ title, note, children }: React.PropsWithChildren<{ title: string, note: string }>) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <p className="text-sm font-semibold">{title}</p>
      {children}
      <p className="tabular text-xs text-muted-foreground">{note}</p>
    </div>
  )
}

function Arrow({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center text-xs text-muted-foreground">
      <span>{label}</span>
      <ArrowRightIcon className="hidden size-5 sm:block" aria-hidden="true" />
      <ArrowDownIcon className="size-5 sm:hidden" aria-hidden="true" />
    </div>
  )
}

/** Each code number is between −1 and 1: a bar up from the middle is positive, down is negative. */
function CodeBars({ code }: { code: number[] }) {
  return (
    <div
      role="img"
      aria-label={`Code: ${code.map((v) => v.toFixed(2)).join(', ')}`}
      className="flex size-28  items-stretch justify-center gap-1 rounded-lg border border-primary/40 bg-primary/5 p-2"
    >
      {code.map((value, i) => (
        <div key={i} className="relative w-2.5 rounded-sm bg-muted">
          <div
            className="absolute inset-x-0 rounded-sm bg-primary"
            style={{ height: `${Math.abs(value) * 50}%`, [value >= 0 ? 'bottom' : 'top']: '50%' }}
          />
        </div>
      ))}
    </div>
  )
}
