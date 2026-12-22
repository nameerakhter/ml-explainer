import { useState } from 'react'

import { formatCell, GridView, pixelStyle, signedStyle } from './grid-view'
import { PICTURES, type PictureId } from './pictures'

import { Playground, Readout, Value } from '@/components/lesson'
import { Input } from '@/components/ui/input'
import { StepControls, useStepLoop } from '@/components/viz'
import { convolve, multiplyCells, parseWeight, windowAt } from '@/lib/ml/convolution'
import { Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

const PRESETS = {
  vertical: { label: 'Vertical edges', values: ['-1', '0', '1', '-1', '0', '1', '-1', '0', '1'] },
  horizontal: { label: 'Horizontal edges', values: ['-1', '-1', '-1', '0', '0', '0', '1', '1', '1'] },
  blur: { label: 'Blur', values: Array<string>(9).fill('1/9') },
  sharpen: { label: 'Sharpen', values: ['0', '-1', '0', '-1', '5', '-1', '0', '-1', '0'] },
}

type PresetId = keyof typeof PRESETS
const CENTRE_ONLY = [0, 0, 0, 0, 1, 0, 0, 0, 0]
const TOTAL = 36

/** Slide a 3 × 3 kernel over an 8 × 8 picture and watch the feature map fill in. */
export default function KernelPlayground() {
  const [pictureId, setPictureId] = useState<PictureId>('seven')
  const [image, setImage] = useState<number[][]>(() => PICTURES.seven.pixels.map((row) => [...row]))
  const [preset, setPreset] = useState<PresetId | 'custom'>('vertical')
  const [texts, setTexts] = useState<string[]>(PRESETS.vertical.values)
  /** How many output numbers are computed. The window sits on the last one. */
  const [step, setStep] = useState(1)
  const [speed, setSpeed] = useState(1)

  const { playing, setPlaying } = useStepLoop({
    speed,
    intervalMs: 500,
    onTick: () => {
      setStep((s) => Math.min(s + 1, TOTAL))
      return step + 1 < TOTAL
    },
  })

  const kernel = [0, 3, 6].map((start) => texts.slice(start, start + 3).map(parseWeight))
  const output = convolve(image, kernel)
  const cols = output[0].length
  const current = Math.max(0, step - 1)
  const row = Math.floor(current / cols)
  const col = current % cols
  const patch = windowAt(image, row, col, 3)
  const products = multiplyCells(patch, kernel)
  const value = output[row][col]
  const maxAbs = Math.max(1, ...output.flat().map(Math.abs))
  const isCentreOnly = kernel.flat().every((w, i) => w === CENTRE_ONLY[i])

  const meaning =
    preset === 'vertical'
      ? value > 0
        ? 'Positive: the right side of the window is brighter than the left.'
        : value < 0
          ? 'Negative: the left side of the window is brighter than the right.'
          : 'Zero: left and right are equally bright, so there is no vertical edge here.'
      : preset === 'horizontal'
        ? value > 0
          ? 'Positive: the bottom of the window is brighter than the top.'
          : value < 0
            ? 'Negative: the top of the window is brighter than the bottom.'
            : 'Zero: top and bottom are equally bright, so there is no horizontal edge here.'
        : preset === 'blur'
          ? 'This is the average brightness of the nine pixels.'
          : preset === 'sharpen'
            ? 'The centre pixel counts five times and its four neighbours count against it.'
            : 'This is your own kernel. A bigger number means a better match with its pattern.'

  function reset() {
    setPlaying(false)
    setStep(1)
  }

  return (
    <Playground
      title="Slide a kernel over a picture"
      description="The outlined 3 × 3 window moves one pixel at a time. Each stop writes one number into the feature map."
      legend={[
        { label: 'window the kernel covers', color: 'var(--viz-highlight)', shape: 'ring' },
        { label: 'positive output', color: 'var(--viz-class-b)', shape: 'square' },
        { label: 'negative output', color: 'var(--viz-class-a)', shape: 'square' },
      ]}
      onReset={() => {
        reset()
        setImage(PICTURES[pictureId].pixels.map((r) => [...r]))
        setPreset('vertical')
        setTexts(PRESETS.vertical.values)
      }}
      readout={
        <Readout>
          <p>
            Stop <Value>{current + 1}</Value> of <Value>{TOTAL}</Value>: window at row{' '}
            <Value>{row + 1}</Value>, column <Value>{col + 1}</Value>. Multiply pixel by weight, cell by
            cell, then add: the output is <Value>{formatCell(value)}</Value>.
          </p>
          <p>{meaning}</p>
        </Readout>
      }
      controls={
        <>
          <StepControls
            className="sm:col-span-2"
            playing={playing}
            onPlayingChange={setPlaying}
            onStep={() => setStep((s) => Math.min(s + 1, TOTAL))}
            onReset={reset}
            step={step}
            finished={step >= TOTAL}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <Segmented
            label="Kernel preset"
            value={preset as PresetId}
            options={(Object.keys(PRESETS) as PresetId[]).map((id) => ({
              value: id,
              label: PRESETS[id].label,
            }))}
            onChange={(id) => {
              setPreset(id)
              setTexts(PRESETS[id].values)
            }}
          />
          <Segmented
            label="Picture"
            value={pictureId}
            options={(Object.keys(PICTURES) as PictureId[]).map((id) => ({
              value: id,
              label: PICTURES[id].label,
            }))}
            onChange={(id) => {
              setPictureId(id)
              setImage(PICTURES[id].pixels.map((r) => [...r]))
              reset()
            }}
          />
        </>
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'all',
              label: 'Slide the window over the whole picture.',
              done: step >= TOTAL,
            },
            {
              id: 'negative',
              label: 'With “Vertical edges”, find a stop where the output is negative.',
              done: preset === 'vertical' && value < 0,
            },
            {
              id: 'copy',
              label: 'Edit the kernel so the feature map is an exact copy of the middle of the picture.',
              done: isCentreOnly,
            },
          ]}
        />
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid items-start gap-5 sm:grid-cols-[8fr_6fr]">
          <GridView
            label="Picture, 8 × 8 (press a pixel to flip it)"
            grid={image}
            cellStyle={pixelStyle}
            highlight={{ row, col, size: 3 }}
            action="flip this pixel between black and white"
            onSelect={(r, c) =>
              setImage(image.map((line, i) => line.map((v, j) => (i === r && j === c ? (v > 4 ? 0 : 9) : v))))
            }
          />
          <GridView
            label="Feature map, 6 × 6 (press a cell to jump)"
            grid={output}
            cellStyle={(v) => signedStyle(v, maxAbs)}
            highlight={{ row, col, size: 1 }}
            filled={step}
            action="move the window here"
            onSelect={(r, c) => {
              setPlaying(false)
              setStep(r * cols + c + 1)
            }}
          />
        </div>

        <div className="grid grid-cols-3 items-start gap-3 sm:gap-5">
          <GridView label="Window" grid={patch} cellStyle={pixelStyle} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <p className="text-sm font-medium">× Kernel</p>
            <div role="group" aria-label="Kernel weights" className="grid grid-cols-3 gap-0.5">
              {texts.map((text, i) => (
                <Input
                  key={i}
                  aria-label={`Kernel weight, row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`}
                  value={text}
                  inputMode="text"
                  autoComplete="off"
                  onChange={(event) => {
                    setPreset('custom')
                    setTexts(texts.map((t, j) => (i === j ? event.target.value : t)))
                  }}
                  className="tabular aspect-square h-auto min-w-0 px-0 text-center text-xs sm:text-sm"
                />
              ))}
            </div>
          </div>
          <GridView label="= Products" grid={products} cellStyle={(v) => signedStyle(v, 45)} />
        </div>
      </div>
    </Playground>
  )
}
