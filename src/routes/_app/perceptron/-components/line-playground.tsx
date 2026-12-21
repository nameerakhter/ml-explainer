import KnobSliders from './knob-sliders'
import PerceptronPlot from './perceptron-plot'

import { Playground, Readout } from '@/components/lesson'
import type { LabeledPoint } from '@/lib/ml/datasets/types'
import { countMistakes, type PerceptronParams } from '@/lib/ml/perceptron'

type LinePlaygroundProps = {
  title: string
  description: string
  data: LabeledPoint[]
  params: PerceptronParams
  onChange: (params: PerceptronParams) => void
  xDomain: [number, number]
  yDomain: [number, number]
  names: [string, string]
  classNames: [string, string]
  showArrow?: boolean
  /** Extra controls after the three knob sliders. */
  extraControls?: React.ReactNode
  /** `TryThis` goals. */
  footer?: React.ReactNode
}

/** Turn the three knobs and watch the neuron's line move over the data. */
export default function LinePlayground({
  title,
  description,
  data,
  params,
  onChange,
  xDomain,
  yDomain,
  names,
  classNames,
  showArrow,
  extraControls,
  footer,
}: LinePlaygroundProps) {
  const mistakes = countMistakes(params, data)
  const lineVisible = Math.hypot(params.w1, params.w2) > 1e-6

  return (
    <Playground
      title={title}
      description={description}
      legend={[
        { label: classNames[0], color: 'var(--viz-class-a)', shape: 'circle' },
        { label: classNames[1], color: 'var(--viz-class-b)', shape: 'triangle' },
        { label: 'the neuron’s line (sum = 0)', color: 'var(--viz-model)', shape: 'line' },
        { label: `side it calls “${classNames[1]}”`, color: 'var(--viz-class-b)', shape: 'area' },
        { label: 'wrong side', color: 'var(--foreground)', shape: 'ring' },
      ]}
      readout={
        <Readout>
          <p>
            {!lineVisible
              ? 'Both weights are 0, so the neuron ignores the inputs. There is no line: the bias alone decides, and every point gets the same answer.'
              : mistakes === 0
                ? `Every one of the ${data.length} points is on the correct side. The line separates the two groups.`
                : `${data.length - mistakes} of ${data.length} points are on the correct side. ${mistakes} ${mistakes === 1 ? 'is' : 'are'} on the wrong side (dashed rings).`}
          </p>
        </Readout>
      }
      controls={
        <>
          <KnobSliders params={params} onChange={onChange} names={names} />
          {extraControls}
        </>
      }
      footer={footer}
    >
      <div className="mx-auto w-full max-w-md">
        <PerceptronPlot
          data={data}
          params={params}
          xDomain={xDomain}
          yDomain={yDomain}
          xLabel={`${names[0]} (x₁)`}
          yLabel={`${names[1]} (x₂)`}
          label={`Scatter plot of ${data.length} points with the neuron's boundary line. ${mistakes} on the wrong side.`}
          showArrow={showArrow}
        />
      </div>
    </Playground>
  )
}
