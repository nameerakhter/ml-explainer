import { useState } from 'react'

import { FuelPlot } from './fuel-plot'

import { Playground, Readout, TryThis, Value } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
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
    <Playground
      title="Bend the line"
      description="Each dot is one trip at a steady speed. Turn the three knobs to make the curve pass close to the dots."
      legend={[
        { label: 'Trip (measured)', color: 'var(--viz-data)' },
        { label: 'Your curve', color: 'var(--viz-model)', shape: 'line' },
        { label: 'Miss (error)', color: 'var(--viz-error)', shape: 'dashed' },
        ...(vertexSpeed !== null ? [{ label: 'Lowest point', color: 'var(--viz-highlight)' }] : []),
      ]}
      onReset={() => {
        setBase(START.base)
        setTilt(START.tilt)
        setBend(START.bend)
      }}
      readout={
        <Readout>
          <p>
            Your model is <strong>{shape}</strong>. It misses the real fuel use by <Value>{miss.toFixed(2)} L</Value> per
            100 km on average.{' '}
            {vertexSpeed !== null ? (
              <>
                It says the car is most efficient at <Value>{Math.round(vertexSpeed)} km/h</Value>.
              </>
            ) : (
              'It has no lowest point inside these speeds, so it cannot answer “which speed saves the most fuel?”'
            )}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Height"
            description="Moves the whole curve up or down."
            value={base}
            min={4}
            max={10}
            step={0.05}
            onChange={setBase}
            valueText={(v) => `height ${v.toFixed(2)}`}
          />
          <ParamSlider
            label="Tilt (speed)"
            description="Rotates the curve, like the weight in linear regression."
            value={tilt}
            min={-3}
            max={3}
            step={0.05}
            onChange={setTilt}
            valueText={(v) => `tilt ${v.toFixed(2)}`}
          />
          <ParamSlider
            label="Bend (speed²)"
            description="Curves the line into a U or an upside-down U."
            value={bend}
            min={-2}
            max={6}
            step={0.05}
            onChange={setBend}
            valueText={(v) => `bend ${v.toFixed(2)}`}
          />
        </>
      }
      footer={
        <>
          <TryThis done={Math.abs(bend) < 0.05 && miss < 0.9}>
            Keep bend at 0 and get the average miss under 0.90 L. That is close to the best a straight line can do
            (about 0.85 L).
          </TryThis>
          <TryThis done={miss < 0.45}>Use the bend knob to get the average miss under 0.45 L.</TryThis>
          <TryThis done={vertexSpeed !== null && vertexSpeed > 45 && vertexSpeed < 65 && miss < 0.6}>
            Make a good curve (miss under 0.60 L) whose lowest point is between 45 and 65 km/h.
          </TryThis>
        </>
      }
    >
      <FuelPlot
        label={`Fuel use against speed for ${FUEL_TRAIN.length} trips, with your curve. Average miss ${miss.toFixed(2)} litres.`}
        points={FUEL_TRAIN}
        predict={predict}
        showMisses
      >
        {(plot) =>
          vertexSpeed !== null ? (
            <g aria-hidden="true">
              <line
                x1={plot.x(vertexSpeed)}
                x2={plot.x(vertexSpeed)}
                y1={plot.y(predict(vertexSpeed))}
                y2={plot.y(plot.y.domain()[0])}
                stroke="var(--viz-highlight)"
                strokeDasharray="2 3"
              />
              <circle cx={plot.x(vertexSpeed)} cy={plot.y(predict(vertexSpeed))} r={5} fill="var(--viz-highlight)" />
            </g>
          ) : null
        }
      </FuelPlot>
    </Playground>
  )
}
