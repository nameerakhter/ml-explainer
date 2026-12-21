import { createFileRoute } from '@tanstack/react-router'

import HandBuiltXor from './-components/hand-built-xor'
import NetworkPlayground, { type PlaygroundConfig } from './-components/network-playground'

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
import { toInputs, toTargets } from '@/lib/ml/datasets/types'
import { makeXorCloud } from '@/lib/ml/datasets/xor'
import { runDevChecks } from '@/lib/ml/dev-checks'
import { createNetwork, gradientCheck } from '@/lib/ml/nn'
import { createRng } from '@/lib/ml/random'

if (import.meta.env.DEV) {
  const cloud = makeXorCloud(3)
  runDevChecks(
    'multilayer-perceptron',
    Object.fromEntries(
      (['tanh', 'relu', 'sigmoid'] as const).map((activation) => [
        `2-4-4-1 ${activation}`,
        () => {
          const net = createNetwork({ sizes: [2, 4, 4, 1], activation }, createRng(3))
          for (const layer of net.layers) net.params.fill(0.05, layer.b, layer.b + layer.nOut)
          return gradientCheck(net, toInputs(cloud), toTargets(cloud))
        },
      ]),
    ),
  )
}

const ONE_NEURON: PlaygroundConfig = {
  dataset: 'xor',
  hiddenLayers: 1,
  neurons: 0,
  activation: 'tanh',
  learningRate: 0.5,
  seed: 1,
  speed: 1,
}

const WITH_HIDDEN: PlaygroundConfig = {
  dataset: 'xor',
  hiddenLayers: 1,
  neurons: 4,
  activation: 'tanh',
  learningRate: 0.5,
  seed: 1,
  speed: 1,
}

export const Route = createFileRoute('/_app/multilayer-perceptron/')({
  head: () => ({ meta: [{ title: 'Layers & the XOR Problem — ML Explainer' }] }),
  component: MultilayerPerceptronPage,
})

function MultilayerPerceptronPage() {
  return (
    <LessonLayout
      slug="multilayer-perceptron"
      recap={[
        'Explain why one neuron cannot learn XOR, and why its loss stalls at about 0.69.',
        'Describe what a hidden layer adds: each hidden neuron draws a line, and the next layer combines them.',
        'Read a network diagram: edge width and color are weights, node brightness is activation.',
        'Write the forward pass of a small MLP and count its weights and biases.',
        'Recognize a training run stuck in a local minimum, and try a new random start.',
      ]}
    >
        <LessonSection id="one-neuron" title="One neuron is stuck">
          <p>
            Remember the hallway light from <LessonLink slug="perceptron">the artificial neuron</LessonLink>? It is on
            when <strong>exactly one</strong> of two switches is up. That pattern is <KeyTerm id="xor">XOR</KeyTerm>, and one
            neuron could not learn it, because one neuron draws one straight line.
          </p>
          <p>
            This time the data is a little messier, as real data is: 40 readings scattered around the four switch
            positions. In the first playground, a single neuron (logistic regression, no hidden layer) trains with{' '}
            <LessonLink slug="gradient-descent">gradient descent</LessonLink>. Press Play and watch the loss.
          </p>

          <NetworkPlayground
            title="A single neuron tries XOR"
            description="No hidden layer: the two inputs go straight into one sigmoid output neuron."
            initial={ONE_NEURON}
            lockArchitecture
            goals={(info) => [
              {
                id: 'stuck',
                label: 'Train for at least 500 steps. Where does the accuracy settle?',
                done: info.step >= 500,
              },
              {
                id: 'lr',
                label: 'Try a much bigger learning rate. Does that help?',
                done: info.step >= 200 && info.config.learningRate >= 2,
              },
            ]}
          />

          <p>
            The loss sinks to about 0.69 and stops. That number is not random: it is the log loss of answering
            &quot;50%&quot; for every point (<Tex>{'-\\ln 0.5 \\approx 0.69'}</Tex>). The best one
            straight line can do here is shrug. A bigger learning rate does not help, because the problem is the shape
            the model can draw, not the speed of learning.
          </p>

          <QuickCheck
            question="Why does the single neuron settle at about 50% confidence everywhere?"
            options={[
              {
                label: 'It needs more training steps.',
                feedback: 'The loss is flat: more steps do not change it. The limit is the shape, not the time.',
              },
              {
                label: 'Any straight line gets about half the points wrong, so the safest answer is “50%” everywhere.',
                correct: true,
                feedback:
                  'Yes. Whatever line it draws, two corners of the XOR pattern end up on the wrong side. Log loss punishes confident mistakes, so gradient descent shrinks the weights toward “I don’t know”.',
              },
              {
                label: 'The sigmoid activation is broken for XOR.',
                feedback: 'The sigmoid works fine. The problem is that one neuron only has one line to draw.',
              },
            ]}
          />
        </LessonSection>

        <LessonSection id="hidden-layer" title="Add a hidden layer">
          <p>
            Now put a few neurons between the inputs and the output: a <KeyTerm id="hidden-layer">hidden layer</KeyTerm>. Each hidden
            neuron looks at both switches and draws its own line. The output neuron no longer looks at the switches
            at all: it looks at the hidden neurons&apos; answers. A network built from such layers is called a{' '}
            <KeyTerm id="multilayer-perceptron">multilayer perceptron</KeyTerm> (MLP).
          </p>
          <p>
            Press Play and watch three things move together: the colored regions on the map, the weights in the
            diagram (edge thickness and color), and the loss curve. Point at a hidden neuron (or tap it) to see the
            line it has learned.
          </p>

          <NetworkPlayground
            title="A multilayer perceptron learns XOR"
            description="Everything here is computed in your browser by a tiny network written from scratch."
            initial={WITH_HIDDEN}
            goals={(info) => [
              {
                id: 'solve',
                label: 'Solve XOR: get every point right.',
                done: info.config.dataset === 'xor' && info.config.neurons > 0 && info.accuracy >= 0.99,
              },
              {
                id: 'inspect',
                label: 'Point at (or tap) a hidden neuron and look at the line it draws.',
                done: info.inspectedNeuron,
              },
              {
                id: 'two',
                label: 'Solve XOR with only 2 hidden neurons. (If it gets stuck, press “New random start”.)',
                done:
                  info.config.dataset === 'xor' &&
                  info.config.neurons === 2 &&
                  info.config.hiddenLayers === 1 &&
                  info.accuracy >= 0.99,
              },
              {
                id: 'spiral',
                label: 'Hard mode: reach 95% on the spiral. You will need two hidden layers.',
                done: info.config.dataset === 'spiral' && info.accuracy >= 0.95,
              },
            ]}
          />

          <Note title="How to read the diagram">
            <p>
              <strong>Edges</strong> are weights: thicker means bigger, orange means positive, blue means negative.{' '}
              <strong>Nodes</strong> light up when the neuron is active for the probe point (the yellow diamond on the
              map): bright orange for a strong positive output, bright blue for a strong negative one, pale for close to 0.
              Tap anywhere on the map to move the probe and watch the activations change.
            </p>
          </Note>

          <p>
            With 2 hidden neurons the network sometimes gets stuck: both neurons learn similar lines, and gradient
            descent cannot pull them apart. That is a real effect called a <KeyTerm id="local-minimum">local minimum</KeyTerm>, a valley
            in the loss that is not the deepest one. More neurons give gradient descent more routes to a good solution,
            which is one reason real networks are much bigger than they &quot;need&quot; to be.
          </p>
        </LessonSection>

        <LessonSection id="inside" title="What the hidden neurons do">
          <p>
            How does a second layer get around the &quot;one line&quot; limit? XOR can be said in words: the light is
            on when <em>at least one</em> switch is up (OR) <em>but not both</em> (AND). Each of those two questions
            is a single line, so one neuron can answer each. Then a third neuron combines the answers. Here is that
            network, with weights we picked by hand.
          </p>

          <HandBuiltXor />

          <p>
            This is the core trick of every neural network. Each layer turns its inputs into new{' '}
            <KeyTerm id="feature">features</KeyTerm>, here &quot;any switch up?&quot; and &quot;both switches up?&quot;. Problems
            that were impossible in the original inputs become easy in the new features: in OR/AND terms, XOR is a
            straight line again. The network you trained in the playground above found its own features. Look at its hidden-neuron
            maps: they are usually not exactly OR and AND, but they do the same job.
          </p>

          <QuickCheck
            question="In the hand-built network, what does the output neuron compute?"
            options={[
              {
                label: 'Roughly “OR minus AND”: on when the OR neuron fires and the AND neuron does not.',
                correct: true,
                feedback:
                  'Its weights are +10 from OR and −10 from AND, with bias −5. Only “OR on, AND off” gives a positive sum.',
              },
              {
                label: 'It looks at the two switches directly and draws its own line.',
                feedback:
                  'The output neuron never sees the switches. Its only inputs are the two hidden neurons’ outputs.',
              },
              {
                label: 'The average of the two hidden neurons.',
                feedback:
                  'An average would treat both the same. The weights have opposite signs: AND pushes the answer down.',
              },
            ]}
          />
        </LessonSection>

        <LessonSection id="numbers" title="The forward pass in numbers">
          <p>
            Running an input through the network, layer by layer, is called the <KeyTerm id="forward-pass">forward pass</KeyTerm>. Every
            neuron does exactly what you saw in lesson 1: a weighted sum plus a bias, then an activation. A layer does
            this for all its neurons at once.
          </p>
          <MathReveal
            steps={[
              {
                tex: '\\mathbf{h} = f(W_1 \\mathbf{x} + \\mathbf{b}_1)',
                explain: (
                  <>
                    The hidden layer. <Tex>{'W_1'}</Tex> is a 4×2 table (matrix) of hidden weights, one row per hidden
                    neuron, and <Tex>{'\\mathbf{b}_1'}</Tex> holds the 4 biases. The activation <Tex>{'f'}</Tex> (tanh,
                    ReLU…) works on each number separately.
                  </>
                ),
              },
              {
                tex: 'h_k = f(W_{k1} x_1 + W_{k2} x_2 + b_k)',
                explain: (
                  <>
                    Row <Tex>{'k'}</Tex> of <Tex>{'W_1'}</Tex> holds the two weights of hidden neuron <Tex>{'k'}</Tex>.
                    This is the weighted sum plus bias from lesson 1, for one neuron.
                  </>
                ),
              },
              {
                tex: '\\hat{y} = \\sigma(\\mathbf{w}_2 \\cdot \\mathbf{h} + b_2)',
                explain: (
                  <>
                    The output uses the sigmoid, so <Tex>{'\\hat{y}'}</Tex> is a probability. Training minimizes the same
                    log loss as in <LessonLink slug="logistic-regression">logistic regression</LessonLink>.
                  </>
                ),
              },
              {
                tex: '(4 \\times 2) + 4 + 4 + 1 = 17',
                explain: (
                  <>
                    Counting knobs: <Tex>{'W_1'}</Tex> has 4 × 2 = 8 weights, <Tex>{'\\mathbf{b}_1'}</Tex> has 4,{' '}
                    <Tex>{'\\mathbf{w}_2'}</Tex> has 4 and <Tex>{'b_2'}</Tex> has 1: 17 numbers, all learned by gradient
                    descent. GPT-3 has about 175 billion.
                  </>
                ),
              },
            ]}
          >
            <p>
              In words: each hidden neuron takes a weighted sum of the inputs, adds its bias and bends the result with
              the activation. The output neuron does the same with the hidden neurons&apos; answers. For 2 inputs, 4
              hidden neurons and 1 output, that is 17 numbers to learn.
            </p>
          </MathReveal>

          <QuickCheck
            question="A network has 2 inputs, 3 hidden neurons and 1 output. How many weights and biases does it have in total?"
            options={[
              {
                label: '6',
                feedback: 'That counts only the weights from the inputs to the hidden layer (2 × 3).',
              },
              {
                label: '13',
                correct: true,
                feedback: 'Hidden layer: 2 × 3 weights + 3 biases = 9. Output: 3 weights + 1 bias = 4. Total 13.',
              },
              {
                label: '9',
                feedback: 'That is the hidden layer only. The output neuron also has 3 weights and a bias.',
              },
            ]}
          />
        </LessonSection>

        <LessonSection id="wider-deeper" title="Wider or deeper?">
          <p>
            In the playground above you can add neurons to a layer (a <em>wider</em> network) or add a second hidden layer (a{' '}
            <em>deeper</em> network). Both add knobs. The <KeyTerm id="universal-approximation">universal approximation theorem</KeyTerm> says one
            hidden layer is enough in principle, if it is wide enough. In practice, depth wins: later layers can reuse
            the features earlier layers built, much like OR and AND were reused above. The spiral in the playground is hard
            for one layer of 8 neurons, but two layers of 8 can solve it.
          </p>
          <KeyIdea title="What we skipped">
            <p>
              The playground trains every weight with gradient descent. But how does it know which way to nudge a weight
              in the <em>first</em> layer, when that weight only affects the output through other neurons? That is the
              job of <strong>backpropagation</strong>, the next lesson.
            </p>
          </KeyIdea>
        </LessonSection>
    </LessonLayout>
  )
}
