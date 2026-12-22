import { ShuffleIcon } from 'lucide-react'
import { useState } from 'react'

import { IconPicker } from './icon-picker'
import { PixelGrid } from './pixel-grid'
import { useTrained } from './use-trained'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { Button } from '@/components/ui/button'
import { ParamSlider } from '@/components/viz'
import { flipPixels, getDenoisingModels, meanSquaredError, run } from '@/lib/ml/autoencoder'
import { TRAINING_ICONS } from '@/lib/ml/datasets/pixel-icons'
import { createRng } from '@/lib/ml/random'

export default function DenoisingDemo() {
  const models = useTrained(getDenoisingModels)
  const [iconId, setIconId] = useState('frame')
  const [share, setShare] = useState(0.05)
  const [seed, setSeed] = useState(1)

  const icon = TRAINING_ICONS.find((i) => i.id === iconId) ?? TRAINING_ICONS[0]
  const noisy = flipPixels(icon.pixels, share, createRng(seed))
  const flipped = noisy.filter((v, i) => v !== icon.pixels[i]).length
  const blank = new Array<number>(64).fill(0)
  const denoised = models ? run(models.denoiser, noisy).output : null
  const plain = models ? run(models.plain, noisy).output : null

  const noisyError = meanSquaredError(icon.pixels, noisy)
  const denoisedError = denoised ? meanSquaredError(icon.pixels, denoised) : null
  const plainError = plain ? meanSquaredError(icon.pixels, plain) : null

  return (
    <Playground
      title="Clean up a damaged picture"
      description="Damage a picture by flipping random pixels, then watch two networks rebuild it."
      onReset={() => {
        setIconId('frame')
        setShare(0.05)
        setSeed(1)
      }}
      readout={
        <Readout>
          {denoisedError !== null && plainError !== null ? (
            <p>
              <Value>{flipped}</Value> of 64 pixels are flipped. Compared with the clean picture, the error is{' '}
              <Value>{noisyError.toFixed(3)}</Value> before cleaning, <Value>{denoisedError.toFixed(3)}</Value>{' '}
              after the denoising network and <Value>{plainError.toFixed(3)}</Value> after the plain one.
            </p>
          ) : (
            <p>Training a denoising network and a plain one…</p>
          )}
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Noise"
            value={share}
            onChange={setShare}
            min={0}
            max={0.4}
            step={0.01}
            format={(v) => `${Math.round(v * 100)}%`}
            description="The chance that each pixel flips between ink and paper."
          />
          <Button variant="outline" className="self-start" onClick={() => setSeed((s) => s + 1)}>
            <ShuffleIcon data-icon="inline-start" />
            New noise
          </Button>
        </>
      }
      footer={
        <>
          <TryThis done={flipped >= 6 && denoisedError !== null && denoisedError < 0.01}>
            Flip at least 6 pixels and still get an error below 0.01 from the denoising network.
          </TryThis>
          <TryThis done={denoisedError !== null && denoisedError > 0.1}>
            Add so much noise that the denoising network fails (error above 0.1).
          </TryThis>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <IconPicker label="Clean picture" icons={TRAINING_ICONS} selected={iconId} onSelect={setIconId} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Panel title="Clean (the goal)" pixels={icon.pixels} />
          <Panel title="Noisy input" pixels={noisy} />
          <Panel title="Denoising network" pixels={denoised ?? blank} />
          <Panel title="Plain network" pixels={plain ?? blank} />
        </div>
      </div>
    </Playground>
  )
}

function Panel({ title, pixels }: { title: string, pixels: number[] }) {
  return (
    <figure className="flex flex-col items-center gap-1.5">
      <PixelGrid pixels={pixels} label={title} className="w-full max-w-32" />
      <figcaption className="text-center text-sm font-medium">{title}</figcaption>
    </figure>
  )
}
