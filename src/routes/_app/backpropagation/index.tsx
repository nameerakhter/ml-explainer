import { createFileRoute, Link } from '@tanstack/react-router'

import CostCalculator from './-components/cost-calculator'
import GraphStepper from './-components/graph-stepper'
import NudgeTest from './-components/nudge-test'

import {
  ExplainerArticle,
  ExplainerCallout,
  ExplainerHero,
  ExplainerSection,
  MathFormula,
} from '@/components/ml-explainer'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { graphGradientError } from '@/lib/ml/backprop-graph'
import { runDevChecks } from '@/lib/ml/dev-checks'
import {
  KeyTerm,
  LessonLink,
  MathReveal,
  QuickCheck,
  Recap,
} from '@/routes/_app/perceptron/-components/kit'

if (import.meta.env.DEV) {
  runDevChecks('backpropagation', {
    'graph, ripe mango': () => graphGradientError({ w1: 0.5, b1: 0.1, w2: -0.8, b2: 0.2 }, { x: 0.8, y: 1 }),
    'graph, unripe mango': () => graphGradientError({ w1: -1.3, b1: 0.4, w2: 2.1, b2: -0.3 }, { x: 0.3, y: 0 }),
  })
}

const SECTIONS = [
  { id: 'blame', title: 'Who is to blame?' },
  { id: 'graph', title: 'A network is a chain of small steps' },
  { id: 'chain-rule', title: 'The chain rule' },
  { id: 'check', title: 'Is the gradient right?' },
  { id: 'fast', title: 'Why backprop is fast' },
  { id: 'layers', title: 'Whole layers at once' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/backpropagation/')({
  head: () => ({ meta: [{ title: 'Backpropagation & the Chain Rule — ML Explainer' }] }),
  component: BackpropagationPage,
})

function BackpropagationPage() {
  return (
    <div className="m-0 w-full">
      <div className="border-border border-b px-6 py-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Backpropagation &amp; the Chain Rule</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        eyebrow="Neural networks · Lesson 4"
        title="Backpropagation & the Chain Rule"
        subtitle="How does blame flow backwards through a network? One multiplication at a time."
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="blame" title="Who is to blame?">
          <p>
            The network in the <LessonLink slug="multilayer-perceptron">last lesson</LessonLink> learned XOR by gradient
            descent. Every step, each of its 17 knobs moved a little in the direction that lowers the loss. For the output
            neuron that is easy to picture: its weights touch the answer directly. But a weight in the <em>first</em> layer
            only affects the answer through other neurons. How does it know which way to move?
          </p>
          <p>
            Think of a kitchen that burned a dish. The head chef blames the sauce cook a lot and the bread baker a little.
            The sauce cook passes part of that blame to whoever chopped the onions. Blame flows backward through the
            kitchen, and everyone gets a share that matches how much they affected the result.{' '}
            <KeyTerm>Backpropagation</KeyTerm> (&quot;backprop&quot;) is that idea, done exactly with numbers. Each knob
            gets its <KeyTerm>gradient</KeyTerm>: how much the loss changes when that knob changes a little.
          </p>
        </ExplainerSection>

        <ExplainerSection id="graph" title="A network is a chain of small steps">
          <p>
            Our running example is the smallest network with a hidden layer: one input, one hidden neuron, one output.
            It looks at a mango&apos;s softness (0.8) and says how sure it is that the mango is ripe. We break its
            calculation into tiny operations (multiply, add, bend) and draw each result as a circle. This drawing is
            called a <KeyTerm>computational graph</KeyTerm>.
          </p>
          <p>
            Press Next to run the <strong>forward pass</strong>: values flow along the arrows to the loss. Keep pressing
            to run the <strong>backward pass</strong>: gradients (purple) flow back the other way.
          </p>

          <GraphStepper />

          <ExplainerCallout variant="tip" title="Two rules do almost all the work">
            <p>
              <strong>Addition</strong> passes blame back unchanged to every input (its slope is 1).{' '}
              <strong>Multiplication</strong> sends each input the <em>other</em> input&apos;s value as its slope. That is
              why w₁&apos;s gradient includes the softness x: a weight on a big input matters more. Activations like tanh
              and the sigmoid each add one more local slope, the ones you met in{' '}
              <LessonLink slug="activation-functions">activation functions</LessonLink>.
            </p>
          </ExplainerCallout>
        </ExplainerSection>

        <ExplainerSection id="chain-rule" title="The chain rule">
          <p>
            Picture three gears in a row. If gear A turns 3 times for every turn of gear B, and B turns 2 times for every
            turn of C, then A turns 3 × 2 = 6 times for every turn of C. Rates of change along a chain{' '}
            <strong>multiply</strong>. That is the <KeyTerm>chain rule</KeyTerm> from calculus, and it is all backprop
            uses.
          </p>
          <p>
            Every edge in the graph has a <em>local slope</em>: how much the next number changes when this one changes a
            little. To get a knob&apos;s gradient, start at the loss and multiply the local slopes along the path back to
            that knob. Backprop is careful bookkeeping: it computes each product once, moving one step at a time, and
            reuses the result for every knob further back.
          </p>

          <MathReveal>
            <p>Written out for w₁, the knob furthest from the loss:</p>
            <MathFormula block>
              {'\\frac{\\partial L}{\\partial w_1} = \\frac{\\partial L}{\\partial p}\\cdot\\frac{\\partial p}{\\partial z_2}\\cdot\\frac{\\partial z_2}{\\partial h}\\cdot\\frac{\\partial h}{\\partial z_1}\\cdot\\frac{\\partial z_1}{\\partial w_1}'}
            </MathFormula>
            <MathFormula block>
              {'= \\underbrace{\\left(-\\tfrac{1}{p}\\right)\\cdot p(1-p)}_{p - 1\\ =\\ p - y} \\cdot\\; w_2 \\;\\cdot\\; (1 - h^2) \\;\\cdot\\; x \\qquad (y = 1)'}
            </MathFormula>
            <p>
              The first two factors combine into <MathFormula>{'p - y'}</MathFormula>, the same &quot;prediction minus
              truth&quot; you saw in logistic regression. In general, a sigmoid output with log loss always gives{' '}
              <MathFormula>{'\\partial L / \\partial z_2 = p - y'}</MathFormula>. That is why the two are used together.
            </p>
            <p>
              With the starting numbers: <MathFormula>{'(0.458 - 1) \\times (-0.8) \\times (1 - 0.462^2) \\times 0.8 \\approx 0.273'}</MathFormula>,
              the purple number on w₁ in Figure 1.
            </p>
          </MathReveal>

          <QuickCheck
            question="In some network, ∂L/∂h = 2 and the hidden neuron’s local slope ∂h/∂z = 0.5. What is ∂L/∂z?"
            options={[
              { label: '2.5', explanation: 'Slopes along a chain multiply, they do not add. Think of the gears.' },
              { label: '1', correct: true, explanation: 'Chain rule: 2 × 0.5 = 1. The blame from above times the local slope.' },
              {
                label: '4',
                explanation: 'That divides by the local slope. Going back through a step multiplies by its slope.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="check" title="Is the gradient right?">
          <p>
            Backprop gives a prediction you can test: if a knob&apos;s gradient is g, nudging that knob by a small amount
            ε should change the loss by about g × ε. Try it below. Programmers use exactly this test, called a{' '}
            <KeyTerm>gradient check</KeyTerm>, to catch bugs in backprop code. Every lesson in this track runs one in the
            background while it is being developed.
          </p>

          <NudgeTest />

          <QuickCheck
            question="A weight has gradient −0.4 and the learning rate is 0.5. What does one gradient-descent step do to the weight?"
            options={[
              {
                label: 'It goes down by 0.2.',
                explanation: 'Gradient descent moves against the gradient. A negative gradient means “raising this lowers the loss”.',
              },
              {
                label: 'It goes up by 0.2.',
                correct: true,
                explanation: 'New weight = old − 0.5 × (−0.4) = old + 0.2. Raising it lowers the loss.',
              },
              {
                label: 'It goes up by 0.4.',
                explanation: 'The learning rate scales the step: 0.5 × 0.4 = 0.2.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="fast" title="Why backprop is fast">
          <p>
            The nudge test also works as a way to <em>get</em> gradients: nudge each weight, run the network again, see
            what changed. Why do we need backprop at all? Because nudging needs one extra forward pass per weight, and
            real networks have millions or billions of weights.
          </p>

          <CostCalculator />

          <p>
            This is why backprop, popularized for neural networks by Rumelhart, Hinton and Williams in 1986, made deep
            learning practical. Modern libraries (PyTorch, JAX, TensorFlow) record the computational graph as your code
            runs and apply the chain rule for you. This is called <KeyTerm>automatic differentiation</KeyTerm>.
          </p>

          <QuickCheck
            question="A network has 1 million weights. Roughly how much work does one backprop gradient cost, compared with one forward pass?"
            options={[
              {
                label: 'About 1 million forward passes.',
                explanation: 'That is the cost of nudging every weight one at a time. Backprop avoids it.',
              },
              {
                label: 'About 2–3 forward passes, no matter how many weights.',
                correct: true,
                explanation:
                  'One forward pass plus one backward pass that costs about twice as much. Every weight’s gradient comes out of that single sweep.',
              },
              {
                label: 'Less than one forward pass.',
                explanation: 'Backprop needs the forward-pass values (like h and p) first, so it costs at least one forward pass.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="layers" title="Whole layers at once">
          <p>
            Real layers have many neurons, but nothing new happens: each neuron is the same multiply-add-bend you stepped
            through, and a neuron that feeds several others collects blame from all of them (the blame adds up). Written
            with tables of numbers (matrices), the backward pass for a whole layer is two short formulas.
          </p>
          <MathReveal>
            <p>
              Let <MathFormula>{'\\boldsymbol{\\delta}^{(l)} = \\partial L / \\partial \\mathbf{z}^{(l)}'}</MathFormula> be the
              blame at layer l&apos;s weighted sums. Starting from the output,{' '}
              <MathFormula>{'\\boldsymbol{\\delta}^{(\\text{out})} = \\mathbf{p} - \\mathbf{y}'}</MathFormula>, and moving back one
              layer:
            </p>
            <MathFormula block>
              {'\\boldsymbol{\\delta}^{(l)} = \\left(W^{(l+1)\\top} \\boldsymbol{\\delta}^{(l+1)}\\right) \\odot f\'(\\mathbf{z}^{(l)}) \\qquad \\frac{\\partial L}{\\partial W^{(l)}} = \\boldsymbol{\\delta}^{(l)}\\, \\mathbf{a}^{(l-1)\\top}'}
            </MathFormula>
            <p>
              <MathFormula>{'W^{\\top}'}</MathFormula> sends blame back along the same weights the signal came through.{' '}
              <MathFormula>{'\\odot'}</MathFormula> multiplies number by number with the activation&apos;s slope. The weight
              gradient is &quot;blame here × input there&quot;, the multiplication rule from Figure 1. This is exactly what{' '}
              <code>backward()</code> in this site&apos;s <code>src/lib/ml/nn.ts</code> does.
            </p>
            <p>
              Notice the factor <MathFormula>{"f'(\\mathbf{z})"}</MathFormula> at every layer. If it is small (a saturated
              sigmoid), blame shrinks layer after layer. That is the vanishing-gradient problem from the{' '}
              <LessonLink slug="activation-functions">activation functions</LessonLink> lesson, and the topic of{' '}
              <LessonLink slug="training-deep-networks">training deep networks</LessonLink>.
            </p>
          </MathReveal>
        </ExplainerSection>

        <ExplainerSection id="recap" title="Recap">
          <Recap
            next="optimizers"
            items={[
              'Break a network into a computational graph of small operations.',
              'Run a forward pass, then a backward pass that multiplies local slopes (the chain rule).',
              'Use the two shortcuts: addition passes blame through; multiplication swaps in the other input.',
              'Check a gradient by nudging a knob and comparing g × ε with the real change.',
              'Explain why backprop costs about one forward and one backward pass, however many weights there are.',
            ]}
          />
        </ExplainerSection>
      </ExplainerArticle>
    </div>
  )
}
