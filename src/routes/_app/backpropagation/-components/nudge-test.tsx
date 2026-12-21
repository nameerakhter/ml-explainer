import { useState } from 'react'

import { Playground, Readout, Stat } from '@/components/lesson'
import { ParamSlider } from '@/components/viz'
import {
  backwardGraph,
  forwardGraph,
  graphLoss,
  type GraphParams,
} from '@/lib/ml/backprop-graph'
import { Segmented, TryThis } from '@/routes/_app/perceptron/-components/kit'

const PARAMS: GraphParams = { w1: 0.5, b1: 0.1, w2: -0.8, b2: 0.2 }
const INPUT = { x: 0.8, y: 1 as const }
type Knob = keyof GraphParams

const LABELS: Record<Knob, string> = { w1: 'w₁', b1: 'b₁', w2: 'w₂', b2: 'b₂' }
const f4 = (v: number) =>
  v < 0 ? `−${Math.abs(v).toFixed(4)}` : `+${v.toFixed(4)}`

/** Check the gradient yourself by nudging one knob. */
export default function NudgeTest() {
  const [knob, setKnob] = useState<Knob>('w1')
  const [nudge, setNudge] = useState(0.05)
  const [tried, setTried] = useState<ReadonlySet<Knob>>(() => new Set(['w1']))

  const before = graphLoss(PARAMS, INPUT)
  const after = graphLoss({ ...PARAMS, [knob]: PARAMS[knob] + nudge }, INPUT)
  const grad = backwardGraph(forwardGraph(PARAMS, INPUT), INPUT.y)[knob]
  const predicted = grad * nudge
  const actual = after - before
  const gap = Math.abs(predicted - actual)
  const relativeGap = Math.abs(actual) > 1e-9 ? gap / Math.abs(actual) : 0

  return (
    <Playground
      title="Check the gradient by hand"
      description="Pick a knob and nudge it. Backprop predicts the change in loss as gradient × nudge. The real network says what actually happens."
      legend={[
        {
          label: 'predicted change (from the gradient)',
          color: 'var(--viz-gradient)',
          shape: 'square',
        },
        {
          label: 'actual change (run the network again)',
          color: 'var(--viz-error)',
          shape: 'square',
        },
      ]}
      readout={
        <Readout>
          The gradient of the loss with respect to {LABELS[knob]} is{' '}
          {grad.toFixed(3)}.{' '}
          {grad < 0
            ? `Raising ${LABELS[knob]} lowers the loss`
            : `Raising ${LABELS[knob]} raises the loss`}
          , so gradient descent will {grad < 0 ? 'raise' : 'lower'} it.{' '}
          {Math.abs(nudge) < 1e-9
            ? 'Move the slider to nudge the knob.'
            : relativeGap < 0.05
              ? 'The prediction and the real change agree closely: the gradient is right.'
              : `The prediction is off by ${(relativeGap * 100).toFixed(0)}%. The gradient is the slope at one point. For a big nudge the curve bends away from that straight-line guess.`}
        </Readout>
      }
      controls={
        <>
          <Segmented
            label="Knob to nudge"
            value={knob}
            options={(Object.keys(LABELS) as Knob[]).map((k) => ({
              value: k,
              label: LABELS[k],
            }))}
            onChange={(next) => {
              setKnob(next)
              setTried((prev) => new Set([...prev, next]))
            }}
          />
          <ParamSlider
            label="Nudge size"
            description="How far to move the knob. Negative moves it down."
            value={nudge}
            min={-1}
            max={1}
            step={0.01}
            format={(v) =>
              v >= 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`
            }
            valueText={(v) =>
              Math.abs(v) < 0.005
                ? 'no nudge'
                : `${v > 0 ? 'up' : 'down'} by ${Math.abs(v).toFixed(2)}, a ${Math.abs(v) < 0.1 ? 'small' : 'big'} nudge`
            }
            onChange={setNudge}
          />
        </>
      }
      footer={
        <TryThis
          goals={[
            {
              id: 'small',
              label:
                'Use a small nudge (under 0.05) and see the two numbers agree.',
              done:
                Math.abs(nudge) > 0 &&
                Math.abs(nudge) < 0.05 &&
                relativeGap < 0.05,
            },
            {
              id: 'big',
              label:
                'Use a big nudge until the prediction is more than 10% off.',
              done: relativeGap > 0.1,
            },
            {
              id: 'all',
              label: 'Check all four knobs.',
              done: tried.size === 4,
            },
          ]}
        />
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Stat
          label="Backprop predicts ΔL"
          value={
            <span style={{ color: 'var(--viz-gradient)' }}>
              {f4(predicted)}
            </span>
          }
          hint={
            <span className="tabular">
              {grad.toFixed(3)} × {nudge.toFixed(2)}
            </span>
          }
        />
        <Stat
          label="Actual ΔL"
          value={
            <span style={{ color: 'var(--viz-error)' }}>{f4(actual)}</span>
          }
          hint={
            <span className="tabular">
              {after.toFixed(4)} − {before.toFixed(4)}
            </span>
          }
        />
      </div>
    </Playground>
  )
}
