import { useState } from 'react'

import { FuelPlot } from './fuel-plot'

import { LessonLink, Playground, Readout, Stat, TryThis, Value } from '@/components/lesson'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ParamSlider } from '@/components/viz'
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
    <Playground
      title="Choose the degree"
      description="Pick how many powers of speed the model gets. The computer then finds the best weights for you."
      legend={[
        { label: 'Training trip', color: 'var(--viz-data)' },
        ...(showNewTrips ? [{ label: 'New trip (not used to fit)', color: 'var(--viz-highlight)', shape: 'ring' as const }] : []),
        { label: 'Best curve of this degree', color: 'var(--viz-model)', shape: 'line' as const },
      ]}
      onReset={() => {
        setDegree(1)
        setShowNewTrips(false)
      }}
      readout={
        <Readout>
          <p>
            Degree <strong>{degree}</strong> gives a <strong>{degreeName}</strong> with {degree + 1} weights. {verdict}
            {showNewTrips ? (
              <>
                {' '}On new trips its error is <Value>{testError.toFixed(3)}</Value>, against{' '}
                <Value>{trainError.toFixed(3)}</Value> on training trips
                {testError > trainError * 2 + 0.05
                  ? ': much worse on data it has not seen.'
                  : ': about as good on data it has not seen.'}
              </>
            ) : null}
          </p>
        </Readout>
      }
      controls={
        <>
          <ParamSlider
            label="Degree (highest power of speed)"
            description="Each extra power adds one more weight, so the curve can make one more turn."
            value={degree}
            min={1}
            max={MAX_DEGREE}
            step={1}
            onChange={setDegree}
            valueText={(v) => `degree ${v}, ${DEGREE_NAMES[v] ?? `degree-${v} curve`}`}
          />
          <div className="flex items-center gap-2 self-end pb-1">
            <Checkbox
              id="show-new-trips"
              checked={showNewTrips}
              onCheckedChange={(checked) => setShowNewTrips(checked === true)}
            />
            <Label htmlFor="show-new-trips" className="text-sm">
              Show {FUEL_TEST.length} new trips
            </Label>
          </div>
        </>
      }
      footer={
        <>
          <TryThis done={degree >= 2 && trainError < 0.25}>
            Find the lowest degree that follows the U shape (training error under 0.25).
          </TryThis>
          <TryThis done={degree === MAX_DEGREE}>
            Push the degree to {MAX_DEGREE}. The training error drops to 0. Is this a good model?
          </TryThis>
          <TryThis done={showNewTrips && degree === 3}>
            Show the new trips and find the degree with the smallest error on them.
          </TryThis>
          <p className="text-xs text-muted-foreground">
            Why a perfect score on training data can be bad is the topic of{' '}
            <LessonLink slug="overfitting">Overfitting &amp; underfitting</LessonLink>.
          </p>
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-5">
        <FuelPlot
          label={`Best ${degreeName} through the fuel data. Training error ${trainError.toFixed(3)}.`}
          points={FUEL_TRAIN}
          hollowPoints={showNewTrips ? FUEL_TEST : []}
          predict={predict}
        />

        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-max text-right font-mono text-xs tabular-nums">
            <caption className="mb-2 text-left font-sans text-xs text-muted-foreground">
              The features the model sees for 3 of the trips. Each new column is one more power of speed.
            </caption>
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                {powers.slice(0, 6).map((power) => (
                  <th key={power} scope="col" className="px-2 py-1 font-medium">
                    {featureName(power)}
                  </th>
                ))}
                {degree > 6 ? <th className="px-2 py-1 font-medium">…</th> : null}
                <th scope="col" className="px-2 py-1 font-medium text-foreground">
                  fuel
                </th>
              </tr>
            </thead>
            <tbody>
              {exampleRows.map((row) => (
                <tr key={row.x} className="border-b border-border last:border-0">
                  {powers.slice(0, 6).map((power) => (
                    <td key={power} className="px-2 py-1">
                      {(row.x ** power).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>
                  ))}
                  {degree > 6 ? <td className="px-2 py-1">…</td> : null}
                  <td className="px-2 py-1 text-foreground">{row.y.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="Error on training trips (MSE)" value={trainError.toFixed(3)} />
          <Stat label="Error on new trips (MSE)" value={showNewTrips ? testError.toFixed(3) : 'hidden'} />
        </div>
      </div>
    </Playground>
  )
}
