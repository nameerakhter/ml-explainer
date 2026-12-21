import { useState } from 'react'

import { Legend, ParamSlider, Readout, SWATCH, TryThis, TryThisList } from '../../-track-supervised'

import { FuelPlot, xScale, yScale } from './fuel-plot'

import { InteractivePanel } from '@/components/ml-explainer'
import { Button } from '@/components/ui/button'
import { FUEL_SPEED_RANGE, FUEL_TRAIN } from '@/lib/ml/datasets/fuel'
import { meanAbsoluteError, scaleX } from '@/lib/ml/polynomial'

const START = { base: 7, tilt: 0, bend: 0 }

/** Hand-tuned curve: fuel = base + tilt·t + bend·t², where t is speed rescaled to −1…1. */
export default function BendTheLine() {
  const [base, setBase] = useState(START.base)
  const [tilt, setTilt] = useState(START.tilt)
  const [bend, setBend] = useState(START.bend)

  const predict = (speed: number) => {
    const t = scaleX(speed, FUEL_SPEED_RANGE)
    return base + tilt * t + bend * t * t
  }
  const miss = meanAbsoluteError(FUEL_TRAIN, predict)

  // Lowest point of the parabola, if it bends up and the bottom is inside the speed range.
  const vertexT = bend > 0.05 ? -tilt / (2 * bend) : null
  const vertexSpeed =
    vertexT !== null && vertexT >= -1 && vertexT <= 1
      ? FUEL_SPEED_RANGE.min + ((vertexT + 1) / 2) * (FUEL_SPEED_RANGE.max - FUEL_SPEED_RANGE.min)
      : null

  const shape =
    Math.abs(bend) < 0.05
      ? 'a straight line'
      : bend > 0
        ? 'a U-shaped curve (it smiles)'
        : 'an upside-down U (it frowns)'

  return (
    <InteractivePanel
      title="Bend the line"
      description="Each dot is one trip at a steady speed. Turn the three knobs to make the curve pass close to the dots."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'Trip (measured)', swatch: SWATCH.dot('var(--ml-class-0)') },
            { label: 'Your curve', swatch: SWATCH.line('var(--ml-regression-line)') },
            { label: 'Miss (error)', swatch: SWATCH.line('var(--ml-residual)', true) },
          ]}
        />
        <FuelPlot
          clipId="bend-clip"
          label={`Fuel use against speed for ${FUEL_TRAIN.length} trips, with your curve. Average miss ${miss.toFixed(2)} litres.`}
          points={FUEL_TRAIN}
          predict={predict}
          showMisses
        >
          {vertexSpeed !== null ? (
            <g>
              <line
                x1={xScale(vertexSpeed)}
                x2={xScale(vertexSpeed)}
                y1={yScale(predict(vertexSpeed))}
                y2={yScale.range()[0]}
                stroke="var(--ml-accent)"
                strokeDasharray="2 3"
              />
              <circle cx={xScale(vertexSpeed)} cy={yScale(predict(vertexSpeed))} r={5} fill="var(--ml-accent)" />
            </g>
          ) : null}
        </FuelPlot>

        <div className="grid gap-4 sm:grid-cols-3">
          <ParamSlider
            label="Height"
            value={base}
            min={4}
            max={10}
            step={0.05}
            onChange={setBase}
            display={base.toFixed(2)}
            valueText={`height ${base.toFixed(2)}: moves the whole curve up or down`}
          />
          <ParamSlider
            label="Tilt (speed)"
            value={tilt}
            min={-3}
            max={3}
            step={0.05}
            onChange={setTilt}
            display={tilt.toFixed(2)}
            valueText={`tilt ${tilt.toFixed(2)}`}
          />
          <ParamSlider
            label="Bend (speed²)"
            value={bend}
            min={-2}
            max={6}
            step={0.05}
            onChange={setBend}
            display={bend.toFixed(2)}
            valueText={`bend ${bend.toFixed(2)}`}
          />
        </div>

        <Readout>
          Your model is <strong>{shape}</strong>. It misses the real fuel use by{' '}
          <strong className="font-mono tabular-nums">{miss.toFixed(2)} L</strong> per 100 km on average.{' '}
          {vertexSpeed !== null ? (
            <>
              It says the car is most efficient at{' '}
              <strong className="font-mono tabular-nums">{Math.round(vertexSpeed)} km/h</strong>.
            </>
          ) : (
            'It has no lowest point inside these speeds, so it cannot answer “which speed saves the most fuel?”'
          )}
        </Readout>

        <TryThisList>
          <TryThis done={Math.abs(bend) < 0.05 && miss < 0.9}>
            Keep bend at 0 and get the average miss under 0.90 L. That is close to the best a straight line can do (about 0.85 L).
          </TryThis>
          <TryThis done={miss < 0.45}>Use the bend knob to get the average miss under 0.45 L.</TryThis>
          <TryThis done={vertexSpeed !== null && vertexSpeed > 45 && vertexSpeed < 65 && miss < 0.6}>
            Make a good curve (miss under 0.60 L) whose lowest point is between 45 and 65 km/h.
          </TryThis>
        </TryThisList>

        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setBase(START.base)
              setTilt(START.tilt)
              setBend(START.bend)
            }}
          >
            Reset knobs
          </Button>
        </div>
      </div>
    </InteractivePanel>
  )
}
