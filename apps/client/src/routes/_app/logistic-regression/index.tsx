import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'


import DecisionBoundaryExplorer from './-components/decision-boundary-explorer'
import GradientDescentExplorer from './-components/gradient-descent-explorer'
import LogLossExplorer from './-components/log-loss-explorer'
import SigmoidExplorer from './-components/sigmoid-explorer'

import {
  ExplainerArticle,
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

const SECTIONS = [
  { id: 'start-here', title: 'Start Here' },
  { id: 'from-regression', title: 'From a Line to a Probability' },
  { id: 'sigmoid', title: 'The Sigmoid' },
  { id: 'decision-boundary', title: 'Decision Boundary' },
  { id: 'evaluation', title: 'Measuring Mistakes' },
  { id: 'learning', title: 'Learning with Gradient Descent' },
  { id: 'interpretation', title: 'Reading the Weights' },
  { id: 'assumptions', title: 'When to Use It' },
]

export const Route = createFileRoute('/_app/logistic-regression/')({
  head: () => ({ meta: [{ title: 'Logistic Regression — ML Explainer' }] }),
  component: LogisticRegressionPage,
})

function LogisticRegressionPage() {
  const [weight, setWeight] = useState(2)
  const [bias, setBias] = useState(-1)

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
              <BreadcrumbPage>Logistic Regression</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        title="Logistic Regression"
        subtitle="From a straight line to yes-or-no predictions"
        author="ML Explainer"
        date="June 2026"
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="start-here" title="Start Here">
          <p>
            Machine learning starts with a simple idea: look at examples, learn a
            pattern, and use that pattern on new examples. When each example
            comes with a correct answer, we call that{' '}
            <strong>supervised learning</strong>.
          </p>
          <p>
            Think of predicting whether an email is spam. Each email gives you
            some numbers you can measure — how long it is, how many links it has,
            and so on. Those measured values are your <strong>features</strong>{' '}
            (we write them as <MathFormula>{'x'}</MathFormula>). The answer you
            want — spam or not spam — is the <strong>label</strong> (we write it
            as <MathFormula>{'y'}</MathFormula>, usually 0 or 1).
          </p>
          <p>
            Before classification, Andrew Ng&apos;s course builds intuition with{' '}
            <strong>linear regression</strong>: predict a number, like a house
            price, using a straight-line formula. The model has two knobs you
            learn from data:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <MathFormula>{'w'}</MathFormula> — the <strong>weight</strong>.
              It says how much each feature matters.
            </li>
            <li>
              <MathFormula>{'b'}</MathFormula> — the <strong>bias</strong>. It
              shifts the line up or down.
            </li>
          </ul>
          <p>
            For one feature, the line looks like this:
          </p>
          <MathFormula block>{'\\hat{y} = w \\cdot x + b'}</MathFormula>
          <p>
            The hat on <MathFormula>{'\\hat{y}'}</MathFormula> means
            &quot;predicted value.&quot; You pick <MathFormula>{'w'}</MathFormula>{' '}
            and <MathFormula>{'b'}</MathFormula> by minimizing a{' '}
            <strong>cost function</strong> — a score that says how far off your
            predictions are — using <strong>gradient descent</strong>, which
            nudges the knobs bit by bit until the error is small. Those same
            ideas carry straight into logistic regression.
          </p>
        </ExplainerSection>

        <ExplainerSection id="from-regression" title="From a Line to a Probability">
          <p>
            Logistic regression is for <strong>classification</strong>: the label
            is 0 or 1, not a free-ranging number like price. Despite the name,
            it is not linear regression — but it reuses the same building
            blocks: features <MathFormula>{'x'}</MathFormula>, weights{' '}
            <MathFormula>{'w'}</MathFormula>, and bias{' '}
            <MathFormula>{'b'}</MathFormula>.
          </p>
          <p>
            We still compute a score with a line:
          </p>
          <MathFormula block>{'z = w \\cdot x + b'}</MathFormula>
          <p>
            A plain line can output any number — 5, −200, 0.3. That is fine for
            house prices, but not for &quot;probability of spam.&quot; A
            probability must stay between 0 and 1. So we pass{' '}
            <MathFormula>{'z'}</MathFormula> through the{' '}
            <strong>sigmoid</strong> function:
          </p>
          <MathFormula block>
            {'P(y=1 \\mid x) = \\sigma(z) = \\frac{1}{1 + e^{-z}}'}
          </MathFormula>
          <p>
            Now the output is always between 0 and 1. We read it as &quot;how
            likely is class 1?&quot; To pick a class, compare to a threshold —
            usually 0.5: if the probability is 0.5 or higher, predict 1;
            otherwise predict 0.
          </p>
        </ExplainerSection>

        <ExplainerSection id="sigmoid" title="The Sigmoid Function">
          <p>
            The sigmoid squashes any real number into the range (0, 1). That is
            its whole job.
          </p>
          <MathFormula block>{'\\sigma(z) = \\frac{1}{1 + e^{-z}}'}</MathFormula>
          <p>
            A few values to anchor your intuition:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              When <MathFormula>{'z'}</MathFormula> is large and positive,{' '}
              <MathFormula>{'\\sigma(z)'}</MathFormula> gets close to 1.
            </li>
            <li>
              When <MathFormula>{'z'}</MathFormula> is large and negative,{' '}
              <MathFormula>{'\\sigma(z)'}</MathFormula> gets close to 0.
            </li>
            <li>
              When <MathFormula>{'z = 0'}</MathFormula>,{' '}
              <MathFormula>{'\\sigma(z) = 0.5'}</MathFormula> — exactly
              undecided.
            </li>
          </ul>
          <p>
            Move the sliders below. You are changing <MathFormula>{'w'}</MathFormula>{' '}
            and <MathFormula>{'b'}</MathFormula>, which changes{' '}
            <MathFormula>{'z'}</MathFormula>, which changes the S-shaped curve.
          </p>
          <SigmoidExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="decision-boundary" title="Decision Boundary">
          <p>
            Each dot below is one email. Blue means not spam (0), red means spam
            (1). The S-curve is the model&apos;s predicted probability. The
            dashed vertical line is the <strong>decision boundary</strong> — where
            the model says &quot;50% spam, 50% not spam.&quot;
          </p>
          <p>
            That boundary sits where <MathFormula>{'z = 0'}</MathFormula>, which
            means <MathFormula>{'w \\cdot x + b = 0'}</MathFormula>. So even
            though we output a probability, the split between classes is still a
            line — the same kind of object you saw in linear regression, just
            used differently.
          </p>
          <p>
            Try the sliders. If <MathFormula>{'w = 0'}</MathFormula>, the feature
            is ignored and every email gets about 50%. A positive{' '}
            <MathFormula>{'w'}</MathFormula> means longer emails lean toward
            spam.
          </p>
          <DecisionBoundaryExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="evaluation" title="Measuring Mistakes">
          <p>
            For regression, we often use squared error: how far is{' '}
            <MathFormula>{'\\hat{y}'}</MathFormula> from the true{' '}
            <MathFormula>{'y'}</MathFormula>? That works when{' '}
            <MathFormula>{'y'}</MathFormula> is a number. For classification,
            squared error on probabilities gives a wobbly cost surface and is a
            poor fit. Instead, logistic regression uses{' '}
            <strong>log loss</strong> (also called binary cross-entropy):
          </p>
          <MathFormula block>
            {'\\mathcal{L} = -\\frac{1}{n} \\sum_{i=1}^{n} \\left[ y_i \\log(\\hat{p}_i) + (1 - y_i) \\log(1 - \\hat{p}_i) \\right]'}
          </MathFormula>
          <p>
            In plain terms: if the true label is 1, push{' '}
            <MathFormula>{'\\hat{p}'}</MathFormula> toward 1. If the true label
            is 0, push it toward 0. Confident wrong answers hurt a lot — which
            is what we want.
          </p>
          <LogLossExplorer />
          <p>
            Once the model is trained, you might also track{' '}
            <strong>accuracy</strong> (how often it is right),{' '}
            <strong>precision</strong> and <strong>recall</strong> (useful when
            one class is rare), or <strong>AUC-ROC</strong> (how well it ranks
            examples). Log loss is what we minimize while learning; the others
            help you judge the finished model.
          </p>
        </ExplainerSection>

        <ExplainerSection id="learning" title="Learning with Gradient Descent">
          <p>
            There is no simple closed-form formula for logistic regression like
            there is for basic linear regression. So we learn{' '}
            <MathFormula>{'w'}</MathFormula> and <MathFormula>{'b'}</MathFormula>{' '}
            the same way Andrew Ng introduces it for every model: repeat
            gradient descent on the cost function.
          </p>
          <MathFormula block>
            {'w \\leftarrow w - \\eta \\cdot \\frac{1}{n} \\sum_{i=1}^{n} (\\hat{p}_i - y_i) \\, x_i'}
          </MathFormula>
          <p>
            <MathFormula>{'\\eta'}</MathFormula> is the <strong>learning rate</strong>{' '}
            — how big each step is. Too large and you overshoot; too small and
            learning crawls. Each step moves <MathFormula>{'w'}</MathFormula> in
            the direction that lowers log loss. Click below to watch the curve
            fit the data step by step.
          </p>
          <GradientDescentExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="interpretation" title="Reading the Weights">
          <p>
            A nice thing about logistic regression: the weights tell a story.
            Inside the model, features combine on a log-odds scale:
          </p>
          <MathFormula block>
            {'\\log\\left(\\frac{P(y=1)}{1 - P(y=1)}\\right) = w \\cdot x + b'}
          </MathFormula>
          <p>
            You do not need to live in log-odds every day. The practical
            takeaway is simpler:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              The <strong>sign</strong> of <MathFormula>{'w_j'}</MathFormula>{' '}
              tells you direction — does bigger{' '}
              <MathFormula>{'x_j'}</MathFormula> push toward class 1 or away from
              it?
            </li>
            <li>
              The <strong>size</strong> of <MathFormula>{'w_j'}</MathFormula>{' '}
              tells you strength — how much that feature moves the score.
            </li>
          </ul>
          <p>
            Example: if <MathFormula>{'w_j = 0.7'}</MathFormula>, increasing{' '}
            <MathFormula>{'x_j'}</MathFormula> by 1 multiplies the odds of class 1
            by <MathFormula>{'e^{0.7} \\approx 2'}</MathFormula> — about double,
            holding everything else fixed.
          </p>
        </ExplainerSection>

        <ExplainerSection id="assumptions" title="When to Use It">
          <p>
            Logistic regression works best when:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              You have labeled examples (supervised learning).
            </li>
            <li>
              The decision boundary is roughly linear — a line (or flat plane in
              higher dimensions) can separate the classes well enough.
            </li>
            <li>
              You want probabilities, not just yes/no labels.
            </li>
            <li>
              You care about understanding which features push the prediction
              up or down.
            </li>
          </ul>
          <p>
            It struggles when classes overlap heavily or the boundary is clearly
            curved. In those cases, a model that cares about geometry and margin
            — like a{' '}
            <Link
              to="/support-vector-machines"
              className="text-primary font-medium hover:underline"
            >
              Support Vector Machine
            </Link>{' '}
            — may fit better. The vocabulary stays the same: features{' '}
            <MathFormula>{'x'}</MathFormula>, weights <MathFormula>{'w'}</MathFormula>
            , bias <MathFormula>{'b'}</MathFormula>, and a line that splits the
            data.
          </p>
        </ExplainerSection>
      </ExplainerArticle>

      <footer className="border-border text-muted-foreground border-t px-6 py-8 text-center text-sm">
        <p>
          Pedagogy inspired by{' '}
          <a
            href="https://www.youtube.com/playlist?list=PLkDaE6sCZn6FNC6YRfRQc_FbeQrF8BwGI"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Andrew Ng&apos;s Machine Learning Specialization
          </a>
          . Visual style influenced by{' '}
          <a
            href="https://mlu-explain.github.io/linear-regression/"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            MLU-Explain
          </a>
          .
        </p>
      </footer>
    </div>
  )
}
