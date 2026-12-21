import { createFileRoute, Link } from '@tanstack/react-router'

import ActivationGallery from './-components/activation-gallery'
import CurveBuilder from './-components/curve-builder'
import VanishingTeaser from './-components/vanishing-teaser'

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
import { ACTIVATIONS, activationDerivativeError, type ActivationName } from '@/lib/ml/activations'
import { runDevChecks } from '@/lib/ml/dev-checks'
import {
  KeyTerm,
  LessonLink,
  MathReveal,
  QuickCheck,
  Recap,
} from '@/routes/_app/perceptron/-components/kit'

if (import.meta.env.DEV) {
  runDevChecks(
    'activation-functions',
    Object.fromEntries(
      (Object.keys(ACTIVATIONS) as ActivationName[]).map((name) => [name, () => activationDerivativeError(name)]),
    ),
    1e-6,
  )
}

const SECTIONS = [
  { id: 'why-bend', title: 'Why a network needs a bend' },
  { id: 'gallery', title: 'Meet the bends' },
  { id: 'choosing', title: 'Which one should I use?' },
  { id: 'vanishing', title: 'A teaser: vanishing gradients' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/activation-functions/')({
  head: () => ({ meta: [{ title: 'Activation Functions — ML Explainer' }] }),
  component: ActivationFunctionsPage,
})

function ActivationFunctionsPage() {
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
              <BreadcrumbPage>Activation Functions</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        eyebrow="Neural networks · Lesson 2"
        title="Activation Functions"
        subtitle="Why do networks need a bend? Without one, a hundred layers are no smarter than one."
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="why-bend" title="Why a network needs a bend">
          <p>
            You run an ice-cream stand. On cold days you sell a few cones. As it gets warmer, sales climb. But
            on scorching days above 30 °C, people stay indoors and sales drop again. You want a model that
            predicts tomorrow&apos;s sales from the temperature forecast.
          </p>
          <p>
            In the <LessonLink slug="perceptron">last lesson</LessonLink>, one neuron could only draw a
            straight line. So let&apos;s use more neurons. Below is a tiny network: the temperature goes into
            three <KeyTerm>hidden neurons</KeyTerm> (neurons between the input and the output). Each hidden
            neuron makes one &quot;piece&quot; of a curve. An output neuron adds the three pieces to a baseline.
          </p>
          <p>
            Each hidden neuron computes a weighted sum, as before, and then passes it through an{' '}
            <KeyTerm>activation function</KeyTerm>: a fixed rule that bends the sum before it goes on. Start
            with &quot;None&quot;, then try the others.
          </p>

          <CurveBuilder />

          <p>
            With &quot;None&quot;, every piece is a straight line, and three straight lines add up to one
            straight line. The bump is out of reach. With a bend, each piece can be flat in one place and
            rise in another, and the sum can go up <em>and</em> down. This is true for any number of layers:
          </p>
          <ExplainerCallout variant="tip" title="The key idea">
            <p>
              Without activation functions, a network of any depth is equivalent to a single neuron. The bend
              is what lets extra neurons and extra layers add new shapes. With enough bent pieces, a network
              can follow any smooth curve as closely as you like. That result is called the{' '}
              <strong>universal approximation theorem</strong>.
            </p>
          </ExplainerCallout>

          <MathReveal>
            <p>
              Write a hidden layer without an activation as <MathFormula>{'h = W_1 x + b_1'}</MathFormula> and
              the output as <MathFormula>{'\\hat{y} = W_2 h + b_2'}</MathFormula>. Substitute:
            </p>
            <MathFormula block>{'\\hat{y} = W_2 (W_1 x + b_1) + b_2 = \\underbrace{(W_2 W_1)}_{W} x + \\underbrace{(W_2 b_1 + b_2)}_{b}'}</MathFormula>
            <p>
              That is one linear layer with weights <MathFormula>{'W'}</MathFormula> and bias{' '}
              <MathFormula>{'b'}</MathFormula>. Stacking more linear layers only multiplies more matrices
              together. With an activation <MathFormula>{'f'}</MathFormula> in between,{' '}
              <MathFormula>{'\\hat{y} = W_2 f(W_1 x + b_1) + b_2'}</MathFormula>, and the two layers no longer
              collapse into one.
            </p>
            <p>
              In Figure 1, hidden neuron k computes <MathFormula>{'f(w_k x + b_k)'}</MathFormula>. Its bend sits
              at <MathFormula>{'x = -b_k / w_k'}</MathFormula> (the triangles), and the output weight{' '}
              <MathFormula>{'v_k'}</MathFormula> sets the size of the piece. &quot;Fit for me&quot; runs
              gradient descent (with the Adam optimizer, covered in lesson 5) on all ten numbers to reduce the
              squared error.
            </p>
          </MathReveal>

          <QuickCheck
            question="You stack 5 layers of neurons with no activation function. What shapes can the network’s output take, for one input?"
            options={[
              {
                label: 'Only a straight line.',
                correct: true,
                explanation:
                  'Each linear layer turns a line into another line. Five of them in a row still give a line (the matrices multiply into one).',
              },
              {
                label: 'Curves with up to 5 bends, one per layer.',
                explanation: 'Bends come from activation functions. With none, there is nothing to make a bend.',
              },
              {
                label: 'Any shape, if the layers are wide enough.',
                explanation:
                  'Width does not help either. Without a bend, the whole network is one weighted sum plus a bias.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="gallery" title="Meet the bends">
          <p>
            You have seen the <strong>step</strong> (from the perceptron) and the <strong>sigmoid</strong> (from{' '}
            <LessonLink slug="logistic-regression">logistic regression</LessonLink>). Three more are common in
            modern networks. For each one, look at two things: the shape of the output, and its{' '}
            <KeyTerm>slope</KeyTerm>, also called the <KeyTerm>derivative</KeyTerm>. The slope says how much the
            output changes when the input changes a little.
          </p>
          <p>
            The slope matters because of how networks learn. <LessonLink slug="gradient-descent">Gradient
            descent</LessonLink> asks every weight: &quot;if I nudge you, how much does the loss change?&quot;
            That answer passes through the activation&apos;s slope. Where the slope is 0, the answer is
            &quot;not at all&quot;, and the weight gets no signal to learn from.
          </p>

          <ActivationGallery />

          <MathReveal>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">f(z)</th>
                    <th className="py-2">slope f′(z)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Sigmoid</td>
                    <td className="py-2 pr-4"><MathFormula>{'\\sigma(z) = \\frac{1}{1+e^{-z}}'}</MathFormula></td>
                    <td className="py-2"><MathFormula>{'\\sigma(z)\\,(1-\\sigma(z)) \\le 0.25'}</MathFormula></td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">Tanh</td>
                    <td className="py-2 pr-4"><MathFormula>{'\\tanh z = \\frac{e^z - e^{-z}}{e^z + e^{-z}}'}</MathFormula></td>
                    <td className="py-2"><MathFormula>{'1 - \\tanh^2 z \\le 1'}</MathFormula></td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pr-4">ReLU</td>
                    <td className="py-2 pr-4"><MathFormula>{'\\max(0, z)'}</MathFormula></td>
                    <td className="py-2"><MathFormula>{'1 \\text{ if } z > 0, \\text{ else } 0'}</MathFormula></td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">GELU</td>
                    <td className="py-2 pr-4"><MathFormula>{'z\\,\\Phi(z)'}</MathFormula></td>
                    <td className="py-2"><MathFormula>{'\\Phi(z) + z\\,\\varphi(z)'}</MathFormula></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              <MathFormula>{'\\Phi'}</MathFormula> and <MathFormula>{'\\varphi'}</MathFormula> are the cumulative
              distribution and density of the standard normal distribution. The figure uses the common tanh
              approximation{' '}
              <MathFormula>{'0.5\\,z\\,(1 + \\tanh(\\sqrt{2/\\pi}\\,(z + 0.044715 z^3)))'}</MathFormula>, which
              differs from the exact GELU by less than 0.001. ReLU has no slope at exactly z = 0. In practice,
              libraries use 0 there.
            </p>
          </MathReveal>

          <QuickCheck
            question="Why do modern networks use smooth bends (or ReLU) instead of the perceptron’s step?"
            options={[
              {
                label: 'The step’s slope is 0 everywhere, so gradient descent gets no signal about which way to move.',
                correct: true,
                explanation:
                  'Exactly. A tiny nudge to a weight never changes a step’s output (except right at the jump), so the loss does not change either.',
              },
              {
                label: 'The step is too slow to compute.',
                explanation: 'The step is the cheapest function here. The problem is its slope, not its speed.',
              },
              {
                label: 'The step can only output positive numbers.',
                explanation:
                  'ReLU and sigmoid also output only non-negative numbers, and they work well. The problem is that the step is flat.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="choosing" title="Which one should I use?">
          <p>A short, practical guide. Each point is a default, not a law:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Hidden layers: start with ReLU.</strong> It is cheap, and its slope is exactly 1 for
              positive inputs, which helps deep networks learn. Its weak spot: a neuron whose input is always
              negative outputs 0 forever. That is a <KeyTerm>dead neuron</KeyTerm>, and it stops learning.
            </li>
            <li>
              <strong>Transformers</strong> (the models behind ChatGPT) usually use GELU, or a close relative.
              The smooth curve near 0 tends to train a little better.
            </li>
            <li>
              <strong>Tanh</strong> is still common inside recurrent networks, where outputs must stay between
              −1 and 1.
            </li>
            <li>
              <strong>Output layer: pick by task, not by fashion.</strong> Sigmoid for a yes/no probability (as
              in logistic regression). No activation for a number such as sales, like Figure 1.
            </li>
          </ul>
        </ExplainerSection>

        <ExplainerSection id="vanishing" title="A teaser: vanishing gradients">
          <p>
            Sigmoid used to be the default for hidden layers. Why did ReLU replace it? Look at the slopes you
            read in Figure 2: sigmoid&apos;s slope is never above 0.25.
          </p>
          <p>
            When a network learns, the learning signal travels backward from the output, through every layer,
            to the first one. You will see exactly how in <LessonLink slug="backpropagation">backpropagation</LessonLink>.
            For now, one fact is enough: at every layer, the signal is <strong>multiplied by the activation&apos;s
            slope</strong>. Multiply by 0.25 ten times and almost nothing is left. This problem is called{' '}
            <KeyTerm>vanishing gradients</KeyTerm>.
          </p>

          <VanishingTeaser />

          <p>
            This chain is a simplification: one neuron per layer, and every weight is 1. Real networks have
            many weights, so the factors also depend on their sizes. The same problem still shows up, and it
            made deep networks very hard to train before about 2010. ReLU, careful starting weights, and batch
            normalization fixed most of it. You will try all three in{' '}
            <LessonLink slug="training-deep-networks">training deep networks</LessonLink>.
          </p>

          <QuickCheck
            question="In a chain where every weight is 1, a gradient passes back through 10 sigmoid layers. At most, how much of it is left?"
            options={[
              {
                label: 'About 0.25 × 10 = 2.5 of it.',
                explanation: 'The factors multiply, they do not add. Each layer scales what is left by its slope.',
              },
              {
                label: 'About 0.25¹⁰, roughly one millionth.',
                correct: true,
                explanation:
                  'Each layer multiplies the signal by a slope of at most 0.25. 0.25¹⁰ ≈ 0.00000095. In Figure 3 it is even smaller, because the slope is below 0.25 away from z = 0.',
              },
              {
                label: 'All of it. Sigmoid keeps the gradient between 0 and 1.',
                explanation:
                  'Sigmoid keeps its output between 0 and 1. Its slope is a different thing, and it is at most 0.25.',
              },
            ]}
          />
        </ExplainerSection>

        <ExplainerSection id="recap" title="Recap">
          <Recap
            next="multilayer-perceptron"
            items={[
              'Explain why layers without activation functions collapse into one linear layer.',
              'Describe step, sigmoid, tanh, ReLU and GELU by shape, range and slope.',
              'Explain why a zero slope stops learning (the step, saturated sigmoids, dead ReLUs).',
              'Pick a sensible default: ReLU or GELU in hidden layers, sigmoid or none at the output.',
              'Explain why multiplying small slopes through many layers makes gradients vanish.',
            ]}
          />
        </ExplainerSection>
      </ExplainerArticle>
    </div>
  )
}
