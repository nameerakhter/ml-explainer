import { useState } from 'react'

import { PixelGrid, PixelRects } from './pixel-grid'
import { useTrained } from './use-trained'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { DraggablePoint, ParamSlider, Plot, usePlot } from '@/components/viz'
import { decode, getLatentModel, meanSquaredError, run } from '@/lib/ml/autoencoder'
import { TRAINING_ICONS } from '@/lib/ml/datasets/pixel-icons'

const START = { x: 0, y: -0.5 }
const DOMAIN: [number, number] = [-1.15, 1.15]

function train() {
  const net = getLatentModel()
  return { net, codes: TRAINING_ICONS.map((icon) => run(net, icon.pixels).code) }
}

export default function LatentExplorer() {
  const trained = useTrained(train)
  const [probe, setProbe] = useState(START)

  const output = trained ? decode(trained.net, [probe.x, probe.y]) : null
  const errors = output ? TRAINING_ICONS.map((icon) => meanSquaredError(icon.pixels, output)) : null
  const nearest = errors ? errors.indexOf(Math.min(...errors)) : 0
  const grey = output ? output.filter((v) => v > 0.2 && v < 0.8).length : 0

  return (
    <Playground
      title="Walk around the map of codes"
      description="Click or drag anywhere on the map. The decoder draws the picture for that point."
      legend={[
        { label: 'Code of a training picture (shown as a thumbnail)', color: 'var(--viz-data)', shape: 'ring' },
        { label: 'Your point', color: 'var(--viz-highlight)' },
      ]}
      onReset={() => setProbe(START)}
      readout={
        <Readout>
          {errors ? (
            <p>
              The code (<Value>{probe.x.toFixed(2)}</Value>, <Value>{probe.y.toFixed(2)}</Value>){' '}
              {errors[nearest] < 0.005 ? (
                <>draws the training picture “{TRAINING_ICONS[nearest].name}”.</>
              ) : (
                <>
                  draws a picture that was not in training. It is closest to “{TRAINING_ICONS[nearest].name}”,
                  with <Value>{grey}</Value> grey pixels.
                </>
              )}
            </p>
          ) : (
            <p>Training a network with a 2-number code…</p>
          )}
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Code number 1 (left–right)"
            value={probe.x}
            onChange={(x) => setProbe((p) => ({ ...p, x }))}
            min={-1}
            max={1}
            step={0.01}
          />
          <ParamSlider
            label="Code number 2 (down–up)"
            value={probe.y}
            onChange={(y) => setProbe((p) => ({ ...p, y }))}
            min={-1}
            max={1}
            step={0.01}
          />
        </>
      }
      footer={
        <>
          <TryThis done={errors !== null && errors[nearest] < 0.005}>
            Find a point that draws one of the training pictures.
          </TryThis>
          <TryThis done={grey >= 12}>
            Find a blurry in-between picture with at least 12 grey pixels.
          </TryThis>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="w-full min-w-0 sm:flex-1">
          <Plot
            label="Map of codes"
            description="Each thumbnail sits at the two numbers the encoder gives that picture."
            xDomain={DOMAIN}
            yDomain={DOMAIN}
            xLabel="code number 1"
            yLabel="code number 2"
            aspectRatio={1}
            maxHeight={440}
          >
            <ClickArea onPick={setProbe} />
            {trained?.codes.map((code, i) => (
              <Thumbnail key={TRAINING_ICONS[i].id} x={code[0]} y={code[1]} pixels={TRAINING_ICONS[i].pixels} />
            ))}
            <DraggablePoint
              x={probe.x}
              y={probe.y}
              onChange={setProbe}
              label="Your point in the code map"
              color="var(--viz-highlight)"
              bounds={{ x: [-1, 1], y: [-1, 1] }}
              step={0.05}
            />
          </Plot>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <p className="text-sm font-semibold">Decoder output</p>
          <PixelGrid
            pixels={output ?? new Array<number>(64).fill(0)}
            label="Picture drawn by the decoder"
            className="size-40"
          />
        </div>
      </div>
    </Playground>
  )
}

/** The plot background: a click or tap moves the probe there. */
function ClickArea({ onPick }: { onPick: (point: { x: number, y: number }) => void }) {
  const plot = usePlot()
  const clamp = (v: number) => Math.min(1, Math.max(-1, v))
  return (
    <rect
      x={plot.margin.left}
      y={plot.margin.top}
      width={plot.innerWidth}
      height={plot.innerHeight}
      fill="transparent"
      className="cursor-crosshair"
      onClick={(event) => {
        const point = plot.toData(event.clientX, event.clientY)
        onPick({ x: clamp(point.x), y: clamp(point.y) })
      }}
    />
  )
}

function Thumbnail({ x, y, pixels }: { x: number, y: number, pixels: number[] }) {
  const plot = usePlot()
  return (
    <g
      transform={`translate(${plot.x(x) - 12}, ${plot.y(y) - 12}) scale(3)`}
      pointerEvents="none"
      shapeRendering="crispEdges"
    >
      <rect x={-0.5} y={-0.5} width={9} height={9} fill="var(--background)" stroke="var(--viz-data)" strokeWidth={0.6} />
      <PixelRects pixels={pixels} />
    </g>
  )
}
