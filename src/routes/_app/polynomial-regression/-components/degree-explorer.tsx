import { useState } from 'react'

import { Legend, LessonLink, ParamSlider, Readout, SWATCH, TryThis, TryThisList } from '../../-track-supervised'

import { FuelPlot } from './fuel-plot'

import { InteractivePanel } from '@/components/ml-explainer'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { FUEL_SPEED_RANGE, FUEL_TEST, FUEL_TRAIN, FUEL_USE_RANGE } from '@/lib/ml/datasets/fuel'
import { fitPolynomial, meanSquaredError, predictPolynomial } from '@/lib/ml/polynomial'

const MAX_DEGREE = FUEL_TRAIN.length - 1
const CHART_XS = Array.from({ length: 121 }, (_, i) => FUEL_SPEED_RANGE.min + i)
const DEGREE_NAMES = ['flat line', 'straight line', 'parabola', 'cubic curve']
const SUPERSCRIPTS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']

function superscript(power: number) {
  return String(power)
    .split('')
    .map((digit) => SUPERSCRIPTS[Number(digit)])
    .join('')
}

function featureName(power: number) {
  return power === 1 ? 'speed' : `speed${superscript(power)}`
}

/** Degree slider: the computer fits the best curve of each degree by least squares. */
export default function DegreeExplorer() {
  const [degree, setDegree] = useState(1)
  const [showNewTrips, setShowNewTrips] = useState(false)

  const model = fitPolynomial(FUEL_TRAIN, degree, FUEL_SPEED_RANGE)
  const predict = (x: number) => predictPolynomial(model, x)
  const trainError = meanSquaredError(FUEL_TRAIN, predict)
  const testError = meanSquaredError(FUEL_TEST, predict)

  const degreeName = DEGREE_NAMES[degree] ?? `degree-${degree} curve`
  const powers = Array.from({ length: degree }, (_, i) => i + 1)
  const exampleRows = [FUEL_TRAIN[0], FUEL_TRAIN[4], FUEL_TRAIN[FUEL_TRAIN.length - 1]]

  // Judge only what the reader can see: does the curve leave the chart anywhere in view?
  const leavesChart = CHART_XS.some((x) => {
    const y = predict(x)
    return y < FUEL_USE_RANGE.min || y > FUEL_USE_RANGE.max
  })
  const verdict =
    trainError < 0.001
      ? 'The curve goes through every training dot exactly. Look at how wildly it swings between them.'
      : degree === 1
        ? 'A straight line cannot follow the U shape.'
        : leavesChart
          ? 'The curve starts to bend sharply to chase single dots, and shoots off the chart near the edges.'
          : 'The curve follows the U shape.'

  return (
    <InteractivePanel
      title="Choose the degree"
      description="Pick how many powers of speed the model gets. The computer then finds the best weights for you."
    >
      <div className="grid gap-5">
        <Legend
          items={[
            { label: 'Training trip', swatch: SWATCH.dot('var(--ml-class-0)') },
            ...(showNewTrips ? [{ label: 'New trip (not used to fit)', swatch: SWATCH.ring('var(--ml-support-vector)') }] : []),
            { label: 'Best curve of this degree', swatch: SWATCH.line('var(--ml-regression-line)') },
          ]}
        />
        <FuelPlot
          clipId="degree-clip"
          label={`Best ${degreeName} through the fuel data. Training error ${trainError.toFixed(3)}.`}
          points={FUEL_TRAIN}
          hollowPoints={showNewTrips ? FUEL_TEST : []}
          predict={predict}
        />

        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
          <ParamSlider
            label="Degree (highest power of speed)"
            value={degree}
            min={1}
            max={MAX_DEGREE}
            step={1}
            onChange={setDegree}
            valueText={`degree ${degree}, ${degreeName}`}
          />
          <div className="flex items-center gap-2 pb-1">
            <Checkbox
              id="show-new-trips"
              checked={showNewTrips}
              onCheckedChange={(checked) => setShowNewTrips(checked === true)}
            />
            <Label htmlFor="show-new-trips" className="text-sm">
              Show {FUEL_TEST.length} new trips
            </Label>
          </div>
        </div>

        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-max text-right font-mono text-xs tabular-nums">
            <caption className="text-muted-foreground mb-2 text-left font-sans text-xs">
              The features the model sees for 3 of the trips. Each new column is one more power of speed.
            </caption>
            <thead>
              <tr className="text-muted-foreground border-border border-b">
                {powers.slice(0, 6).map((power) => (
                  <th key={power} scope="col" className="px-2 py-1 font-medium">
                    {featureName(power)}
                  </th>
                ))}
                {degree > 6 ? <th className="px-2 py-1 font-medium">…</th> : null}
                <th scope="col" className="text-foreground px-2 py-1 font-medium">fuel</th>
              </tr>
            </thead>
            <tbody>
              {exampleRows.map((row) => (
                <tr key={row.x} className="border-border border-b last:border-0">
                  {powers.slice(0, 6).map((power) => (
                    <td key={power} className="px-2 py-1">
                      {(row.x ** power).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>
                  ))}
                  {degree > 6 ? <td className="px-2 py-1">…</td> : null}
                  <td className="text-foreground px-2 py-1">{row.y.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="Error on training trips (MSE)" value={trainError.toFixed(3)} />
          <Stat
            label="Error on new trips (MSE)"
            value={showNewTrips ? testError.toFixed(3) : 'hidden'}
            muted={!showNewTrips}
          />
        </div>

        <Readout>
          Degree <strong>{degree}</strong> gives a <strong>{degreeName}</strong> with {degree + 1} weights. {verdict}
          {showNewTrips ? (
            <>
              {' '}On new trips its error is {testError.toFixed(3)}, against {trainError.toFixed(3)} on training trips
              {testError > trainError * 2 + 0.05 ? ': much worse on data it has not seen.' : ': about as good on data it has not seen.'}
            </>
          ) : null}
        </Readout>

        <TryThisList>
          <TryThis done={degree >= 2 && trainError < 0.25}>
            Find the lowest degree that follows the U shape (training error under 0.25).
          </TryThis>
          <TryThis done={degree === MAX_DEGREE}>
            Push the degree to {MAX_DEGREE}. The training error drops to 0. Is this a good model?
          </TryThis>
          <TryThis done={showNewTrips && degree === 3}>
            Show the new trips and find the degree with the smallest error on them.
          </TryThis>
        </TryThisList>
        <p className="text-muted-foreground text-xs">
          Why a perfect score on training data can be bad is the topic of{' '}
          <LessonLink slug="overfitting">Overfitting &amp; underfitting</LessonLink>.
        </p>
      </div>
    </InteractivePanel>
  )
}

function Stat({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="bg-muted/50 rounded-lg px-4 py-3">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className={muted ? 'text-muted-foreground font-mono text-lg' : 'font-mono text-lg font-semibold tabular-nums'}>
        {value}
      </p>
    </div>
  )
}
