import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import { TryThis } from './-components/kit'
import LinePlayground from './-components/line-playground'
import NeuronCalculator from './-components/neuron-calculator'
import PerceptronTrainer from './-components/perceptron-trainer'
import XorTeaser from './-components/xor-teaser'

import {
  KeyIdea,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  Note,
  QuickCheck,
  Tex,
} from '@/components/lesson'
import { FRUIT_DATA } from '@/lib/ml/datasets/fruit'
import { countMistakes, perceptronOutput, type PerceptronParams } from '@/lib/ml/perceptron'

const START_KNOBS: PerceptronParams = { w1: 1, w2: 0.2, b: -0.9 }
const TRAINER_START: PerceptronParams = { w1: -0.5, w2: 0.3, b: 0.2 }

export const Route = createFileRoute('/_app/perceptron/')({
  head: () => ({ meta: [{ title: 'The artificial neuron — ML Explainer' }] }),
  component: PerceptronPage,
})

function PerceptronPage() {
  const [knobs, setKnobs] = useState<PerceptronParams>(START_KNOBS)
  const mistakes = countMistakes(knobs, FRUIT_DATA)
  const flipped =
    perceptronOutput(knobs, 0.1, 0.1) === 1 && perceptronOutput(knobs, 0.9, 0.9) === 0

  return (
    <LessonLayout
      slug="perceptron"
      intro="Less than you fear: a neuron adds up evidence and makes a call."
      recap={[
        'Compute what a neuron outputs: weighted sum of inputs, plus bias, then a step.',
        'Explain how the weights tilt the decision line and the bias slides it.',
        'Describe the perceptron rule: when wrong, add or subtract the example’s features.',
        'See logistic regression as one neuron with a smooth sigmoid instead of a step.',
        'Explain why one neuron cannot solve XOR: it can only draw one straight line.',
      ]}
    >
      <LessonSection id="neuron" title="One neuron, one decision">
        <p>
          A fruit seller picks up a mango, gives it a squeeze, and sniffs it. In one second they decide:
          ripe or not ripe. They do not write an equation. They weigh a few clues, and some clues count
          more than others.
        </p>
        <p>
          An <KeyTerm id="artificial-neuron">artificial neuron</KeyTerm> is a tiny machine that does the
          same thing with numbers. It takes a few measurements, multiplies each one by how much it
          matters, adds them up, and makes a yes-or-no call. Every neural network, from a spam filter to
          ChatGPT, is built from many of these parts, with one change you will see later in this lesson.
        </p>
        <p>Our running example for this lesson is that mango. We measure two things, each from 0 to 1:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong>softness</strong> (<Tex>{'x_1'}</Tex>): 0 is rock hard, 1 is very soft;
          </li>
          <li>
            <strong>sweetness</strong> (<Tex>{'x_2'}</Tex>): 0 is sour, 1 is very sweet.
          </li>
        </ul>
        <p>The neuron has three knobs:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            a <KeyTerm id="weight">weight</KeyTerm> for each input (<Tex>{'w_1, w_2'}</Tex>). It says how
            much that clue counts, and in which direction. A negative weight means &quot;this clue is
            evidence <em>against</em>&quot;;
          </li>
          <li>
            a <KeyTerm id="bias">bias</KeyTerm> (<Tex>{'b'}</Tex>). It is the neuron&apos;s starting mood
            before it looks at anything. A very negative bias means &quot;I need a lot of evidence before
            I say yes&quot;.
          </li>
        </ul>
        <p>
          The neuron multiplies, adds, and then passes the sum through a{' '}
          <KeyTerm id="step-function">step function</KeyTerm>: if the sum is 0 or more, the answer is 1
          (&quot;ripe&quot;); otherwise it is 0 (&quot;not ripe&quot;). Try it.
        </p>

        <NeuronCalculator params={knobs} onChange={setKnobs} />

        <MathReveal
          steps={[
            {
              tex: 'z = w_1 x_1 + w_2 x_2 + b',
              explain: 'The weighted sum: each input times its weight, plus the bias.',
            },
            {
              tex: '\\hat{y} = \\text{step}(z) = \\begin{cases} 1 & \\text{if } z \\ge 0 \\\\ 0 & \\text{if } z < 0 \\end{cases}',
              explain: 'The step turns the sum into a call: 1 means “ripe”, 0 means “not ripe”.',
            },
            {
              tex: 'z = \\mathbf{w} \\cdot \\mathbf{x} + b',
              explain:
                'With many inputs, write the weights and inputs as lists (vectors) and use the dot product. It is the same sum in one short line.',
            },
          ]}
        >
          <p>
            The neuron computes a weighted sum, then applies the step. This one-neuron model is called a{' '}
            <strong>perceptron</strong>. Frank Rosenblatt introduced it in 1958 and built it as a machine
            soon after.
          </p>
        </MathReveal>

        <Note title="Why 'neuron'?">
          <p>
            The name comes from brain cells, which collect signals from neighbours and &quot;fire&quot;
            when the total is high enough. That is where the analogy stops. An artificial neuron is a few
            lines of arithmetic, not a model of biology.
          </p>
        </Note>

        <QuickCheck
          question={
            <>
              A neuron has <Tex>{'w_1 = 2'}</Tex>, <Tex>{'w_2 = 0'}</Tex>, <Tex>{'b = -1'}</Tex>. A mango
              has softness 0.4 and sweetness 0.9. What does the neuron say?
            </>
          }
          options={[
            {
              label: 'Ripe, because the mango is very sweet.',
              feedback:
                'Sweetness has weight 0, so the neuron ignores it completely. Only softness counts here.',
            },
            {
              label: 'Not ripe.',
              correct: true,
              feedback: 'z = 0.4 × 2 + 0.9 × 0 − 1 = −0.2. That is below 0, so the step outputs 0.',
            },
            {
              label: 'It cannot decide, because z is close to 0.',
              feedback:
                'The step function always decides. Close to 0 or not, −0.2 is below 0, so the answer is 0. (A softer neuron that can say "maybe" comes in the next lesson.)',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="line" title="Every neuron draws a line">
        <p>
          Now look at 24 mangoes at once. Each mango is a dot: softness goes right, sweetness goes up. The
          seller already labelled them. Orange triangles are ripe, blue circles are not.
        </p>
        <p>
          For every spot on this map, the neuron gives an answer. The spots where the sum is exactly 0
          form a straight line, the <KeyTerm id="decision-boundary">decision boundary</KeyTerm>. On one
          side the neuron says &quot;ripe&quot;, on the other &quot;not ripe&quot;. The knobs are the same
          as in the playground above, so your settings carry over.
        </p>

        <LinePlayground
          title="The neuron's line on 24 mangoes"
          description="Move the knobs to put every orange triangle on the shaded side and every blue circle on the other."
          data={FRUIT_DATA}
          params={knobs}
          onChange={setKnobs}
          xDomain={[0, 1]}
          yDomain={[0, 1]}
          names={['softness', 'sweetness']}
          classNames={['not ripe', 'ripe']}
          showArrow
          footer={
            <TryThis
              goals={[
                { id: 'all', label: 'Sort all 24 mangoes correctly.', done: mistakes === 0 },
                {
                  id: 'vertical',
                  label: 'Sort them all with the sweetness weight at 0. What does the line look like?',
                  done: mistakes === 0 && Math.abs(knobs.w2) < 0.001,
                },
                {
                  id: 'flip',
                  label: 'Make the neuron call hard, sour mangoes ripe and soft, sweet ones not ripe.',
                  done: flipped,
                },
              ]}
            />
          }
        />

        <p>Three things to notice while you play:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>The weights set the tilt.</strong> The arrow <em>w</em> always points straight out of
            the line, toward the &quot;ripe&quot; side. Turn a weight to 0 and the line stands parallel to
            that axis: the neuron no longer cares about that clue.
          </li>
          <li>
            <strong>The bias slides the line</strong> without turning it. A more negative bias pushes the
            line toward the &quot;ripe&quot; corner, so the neuron needs more evidence to say yes.
          </li>
          <li>
            <strong>Flip the signs of all three knobs</strong> and the line stays put, but the two sides
            swap answers.
          </li>
        </ul>

        <MathReveal
          steps={[
            {
              tex: 'w_1 x_1 + w_2 x_2 + b = 0',
              explain: 'Every point on the line has a sum of exactly 0.',
            },
            {
              tex: 'x_2 = -\\frac{w_1}{w_2}\\, x_1 - \\frac{b}{w_2}',
              explain: (
                <>
                  When <Tex>{'w_2 \\ne 0'}</Tex>, solve for <Tex>{'x_2'}</Tex>. This is the familiar
                  slope-intercept form.
                </>
              ),
            },
            {
              tex: 'd = \\frac{z}{\\lVert \\mathbf{w} \\rVert}',
              explain: (
                <>
                  The vector <Tex>{'\\mathbf{w} = (w_1, w_2)'}</Tex> is perpendicular to the line. The
                  signed distance <Tex>{'d'}</Tex> from a point to the line is the sum z divided by the
                  length of w, so z measures how far (and on which side) a mango sits, scaled by the size
                  of the weights.
                </>
              ),
            },
          ]}
        >
          <p>The boundary is the set of points where the sum is exactly zero.</p>
        </MathReveal>

        <QuickCheck
          question="You multiply all three knobs (both weights and the bias) by 2. What happens to the line?"
          options={[
            {
              label: 'It moves twice as far from the centre.',
              feedback:
                'The line is where z = 0. Doubling every knob doubles z everywhere, and 2 × 0 is still 0, so the same points sit on the line.',
            },
            {
              label: 'Nothing. The line and both sides stay the same.',
              correct: true,
              feedback:
                'z doubles everywhere, but its sign never changes. The step only looks at the sign, so every answer stays the same.',
            },
            {
              label: 'It gets twice as steep.',
              feedback: 'The steepness depends on the ratio w₁ / w₂. Doubling both leaves the ratio unchanged.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="learning" title="Learning the knobs">
        <p>
          You set the knobs by eye. With 2 inputs that is fine. With 784 inputs (the pixels of a small
          image) nobody can do it by hand. We want the neuron to find its own knobs from labelled
          examples. That is what <em>learning</em> means here.
        </p>
        <p>
          The oldest recipe is the{' '}
          <KeyTerm id="perceptron-learning-rule">perceptron learning rule</KeyTerm>. Go through the
          mangoes one at a time. If the neuron gets a mango right, do nothing. If it gets one wrong, nudge
          the knobs toward the right answer:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            It said &quot;not ripe&quot; for a ripe mango? <strong>Add</strong> a small amount of that
            mango&apos;s features to the weights, and add a little to the bias.
          </li>
          <li>
            It said &quot;ripe&quot; for an unripe one? <strong>Subtract</strong> them instead.
          </li>
        </ul>
        <p>
          The size of the nudge is the <KeyTerm id="learning-rate">learning rate</KeyTerm>, written η (the
          Greek letter &quot;eta&quot;). Watch the line swing each time it fixes a mistake.
        </p>

        <PerceptronTrainer data={FRUIT_DATA} start={TRAINER_START} />

        <MathReveal
          steps={[
            {
              tex: 'w_i \\leftarrow w_i + \\eta\\,(y - \\hat{y})\\,x_i \\qquad b \\leftarrow b + \\eta\\,(y - \\hat{y})',
              explain:
                'Each weight moves by η times the error times its input. The bias moves by η times the error.',
            },
            {
              tex: 'y - \\hat{y} \\in \\{-1,\\ 0,\\ +1\\}',
              explain:
                'When the prediction is right, the error is 0 and nothing changes. When it is wrong, the error is +1 or −1, which picks “add” or “subtract”.',
            },
          ]}
        >
          <p>
            For a mango with features <Tex>{'(x_1, x_2)'}</Tex>, true label <Tex>{'y'}</Tex> and prediction{' '}
            <Tex>{'\\hat{y}'}</Tex>, the rule changes the knobs only when the prediction is wrong. The{' '}
            <strong>perceptron convergence theorem</strong> (1962) proves that if some line separates the
            two groups perfectly, this rule finds one in a finite number of steps.
          </p>
        </MathReveal>

        <QuickCheck
          question="The neuron says “ripe” (1) for a mango that is not ripe (0). What does the rule do to the weights?"
          options={[
            {
              label: 'Subtracts η × the mango’s features from the weights.',
              correct: true,
              feedback:
                'y − ŷ = 0 − 1 = −1, so the update subtracts. The weighted sum for this mango drops, which moves it toward the “not ripe” side.',
            },
            {
              label: 'Adds η × the mango’s features to the weights.',
              feedback:
                'Adding would raise this mango’s sum and make the neuron even more sure it is ripe. That is the wrong direction.',
            },
            {
              label: 'Sets the weights back to 0 and starts again.',
              feedback:
                'The rule only nudges. Starting over would throw away everything learned from the other mangoes.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="logistic" title="You have met this neuron before">
        <p>
          Replace the hard step with the smooth S-shaped sigmoid, and the
          neuron no longer says only 0 or 1. It says &quot;72% sure this is ripe&quot;. That model has a
          name you know: <LessonLink slug="logistic-regression">logistic regression</LessonLink>.
          Logistic regression <em>is</em> one artificial neuron.
        </p>
        <p>
          The smooth version has a big advantage. Its output changes a little when a knob changes a
          little, so we can ask &quot;which way should each knob move to reduce the{' '}
          <LessonLink slug="loss-functions">loss</LessonLink> (the score for how wrong the model is)?&quot;
          and use <LessonLink slug="gradient-descent">gradient descent</LessonLink>. The step function is
          flat almost everywhere, so it gives no such hint. That is why modern networks use{' '}
          <KeyTerm id="activation-function">activation functions</KeyTerm> with a useful slope instead of
          the step, the topic of the next lesson.
        </p>
        <KeyIdea title="Same idea, two names">
          <p>
            The gradient-descent update for logistic regression is{' '}
            <Tex>{'w_i \\leftarrow w_i + \\eta\\,(y - p)\\,x_i'}</Tex>, where p is the predicted
            probability. Compare it with the perceptron rule above: the only change is <Tex>{'p'}</Tex> in
            place of <Tex>{'\\hat{y}'}</Tex>. The perceptron rule is the &quot;all or nothing&quot; version
            of the same nudge.
          </p>
        </KeyIdea>
      </LessonSection>

      <LessonSection id="limits" title="What one neuron cannot do">
        <p>
          A hallway has a light with a switch at each end. Flip either switch and the light changes. So
          the light is on when <strong>exactly one</strong> switch is up, and off when both are up or both
          are down. This pattern is called <KeyTerm id="xor">XOR</KeyTerm> (&quot;exclusive or&quot;).
        </p>
        <p>Can one neuron learn the hallway light? Here are the four cases. Give it a try.</p>

        <XorTeaser />

        <p>
          No matter how you turn the knobs, one corner stays wrong. The two &quot;on&quot; corners sit on
          one diagonal and the two &quot;off&quot; corners on the other. No single straight line can put
          both diagonals on different sides. In 1969, Marvin Minsky and Seymour Papert made this limit
          famous, and interest in neural networks dropped for over a decade.
        </p>
        <p>
          The fix is to use more than one neuron: let some neurons draw lines, and let another neuron
          combine their answers. Before we can stack neurons, we need one more ingredient: the
          &quot;bend&quot; that makes a stack more powerful than a single layer.
        </p>

        <QuickCheck
          question="Why can't one neuron get all four XOR corners right?"
          options={[
            {
              label: 'Its decision boundary is a single straight line, and no line separates the two diagonals.',
              correct: true,
              feedback:
                'Exactly. A neuron splits the plane into two half-planes. XOR needs a region shaped like two opposite corners, which is not a half-plane.',
            },
            {
              label: 'The learning rate is too large.',
              feedback:
                'Any learning rate fails. You tried by hand in the playground above with no learning rate at all, and still could not do it.',
            },
            {
              label: 'There are only four examples, which is too little data.',
              feedback:
                'More data would not help. Even with thousands of noisy XOR points, one line still cannot separate them.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
