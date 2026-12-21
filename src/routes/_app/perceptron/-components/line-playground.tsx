import { Legend, Readout, SWATCH } from './kit'
import KnobSliders from './knob-sliders'
import PerceptronPlot from './perceptron-plot'

import { InteractivePanel } from '@/components/ml-explainer'
import type { LabeledPoint } from '@/lib/ml/datasets/types'
import { countMistakes, type PerceptronParams } from '@/lib/ml/perceptron'

type LinePlaygroundProps = React.PropsWithChildren<{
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
}>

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
  children,
}: LinePlaygroundProps) {
  const mistakes = countMistakes(params, data)
  const lineVisible = Math.hypot(params.w1, params.w2) > 1e-6

  return (
    <InteractivePanel title={title} description={description}>
      <div className="grid gap-5">
        <Legend
          items={[
            { label: classNames[0], swatch: SWATCH.class0 },
            { label: classNames[1], swatch: SWATCH.class1 },
            { label: 'the neuron’s line (sum = 0)', swatch: SWATCH.line('var(--ml-decision-boundary)') },
            { label: `side it calls “${classNames[1]}”`, swatch: SWATCH.area('var(--ml-class-1)', 0.3) },
            {
              label: 'wrong side',
              swatch: <circle cx="8" cy="8" r="6" fill="none" stroke="var(--foreground)" strokeWidth={1.5} strokeDasharray="2 2" />,
            },
          ]}
        />
        <div className="mx-auto w-full max-w-md">
          <PerceptronPlot
            data={data}
            params={params}
            xDomain={xDomain}
            yDomain={yDomain}
            xLabel={`${names[0]} (x₁)`}
            yLabel={`${names[1]} (x₂)`}
            ariaLabel={`Scatter plot of ${data.length} points with the neuron's boundary line. ${mistakes} on the wrong side.`}
            showArrow={showArrow}
          />
        </div>
        <Readout>
          {!lineVisible
            ? 'Both weights are 0, so the neuron ignores the inputs. There is no line: the bias alone decides, and every point gets the same answer.'
            : mistakes === 0
              ? `Every one of the ${data.length} points is on the correct side. The line separates the two groups.`
              : `${data.length - mistakes} of ${data.length} points are on the correct side. ${mistakes} ${mistakes === 1 ? 'is' : 'are'} on the wrong side (dashed rings).`}
        </Readout>
        <KnobSliders params={params} onChange={onChange} names={names} />
        {children}
      </div>
    </InteractivePanel>
  )
}
