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
  { id: 'introduction', title: 'Introduction' },
  { id: 'sigmoid', title: 'The Sigmoid' },
  { id: 'decision-boundary', title: 'Decision Boundary' },
  { id: 'evaluation', title: 'Model Evaluation' },
  { id: 'learning', title: 'Learning Coefficients' },
  { id: 'interpretation', title: 'Interpretation' },
  { id: 'assumptions', title: 'Assumptions' },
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
        subtitle="A Visual Introduction To Binary Classification"
        author="ML Explainer"
        date="June 2026"
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="introduction" title="Introduction">
          <p>
            Logistic regression is a supervised classification algorithm that
            models the probability of a binary outcome (0 or 1) as a function of
            one or more input features. Despite its name, it is a{' '}
            <strong>classification</strong> method — not regression — because
            the output is a probability bounded between 0 and 1.
          </p>
          <p>
            The model assumes a linear relationship between features and the{' '}
            <em>log-odds</em> of the outcome, then passes that linear
            combination through a sigmoid function to produce a probability:
          </p>
          <MathFormula block>
            {'P(y=1 \\mid x) = \\sigma(w^\\top x + b) = \\frac{1}{1 + e^{-(w^\\top x + b)}}'}
          </MathFormula>
          <p>where:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <MathFormula>{'x'}</MathFormula> — input features (e.g., email length, patient
              age)
            </li>
            <li>
              <MathFormula>{'w'}</MathFormula> — learned weights (one per feature)
            </li>
            <li>
              <MathFormula>{'b'}</MathFormula> — bias (intercept) term
            </li>
            <li>
              <MathFormula>{'\\sigma'}</MathFormula> — the sigmoid function, squashing any
              real number into (0, 1)
            </li>
          </ul>
          <p>
            To make a hard classification, we compare the predicted probability
            to a threshold (typically 0.5): if{' '}
            <MathFormula>{'P(y=1 \\mid x) \\geq 0.5'}</MathFormula>, predict class 1;
            otherwise predict class 0.
          </p>
        </ExplainerSection>

        <ExplainerSection id="sigmoid" title="The Sigmoid Function">
          <p>
            The sigmoid (logistic) function is what makes logistic regression
            work for classification. It takes any real-valued score{' '}
            <MathFormula>{'z = w \\cdot x + b'}</MathFormula> and maps it smoothly to a
            probability:
          </p>
          <MathFormula block>{'\\sigma(z) = \\frac{1}{1 + e^{-z}}'}</MathFormula>
          <p>
            Key properties: when <MathFormula>{'z \\to +\\infty'}</MathFormula>,{' '}
            <MathFormula>{'\\sigma(z) \\to 1'}</MathFormula>; when{' '}
            <MathFormula>{'z \\to -\\infty'}</MathFormula>, <MathFormula>{'\\sigma(z) \\to 0'}</MathFormula>
            ; and <MathFormula>{'\\sigma(0) = 0.5'}</MathFormula>. The curve is always
            S-shaped, never exceeding the (0, 1) interval.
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
            Consider predicting whether an email is spam based on its length.
            Each point below is one email: blue circles are not spam (0), red
            circles are spam (1). The S-curve shows the model&apos;s predicted
            probability, and the vertical dashed line marks the{' '}
            <strong>decision boundary</strong> — where{' '}
            <MathFormula>{'P(y=1) = 0.5'}</MathFormula>.
          </p>
          <p>
            Adjust the weight and bias sliders. A weight of zero means the model
            ignores the feature entirely (predicting ~0.5 for everything). A
            positive weight means longer emails are more likely classified as
            spam.
          </p>
          <DecisionBoundaryExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="evaluation" title="Model Evaluation">
          <p>
            For classification, we need loss functions suited to probabilities.
            The standard choice is <strong>log loss</strong> (binary
            cross-entropy), which penalizes confident wrong predictions
            heavily:
          </p>
          <MathFormula block>
            {'\\mathcal{L} = -\\frac{1}{n} \\sum_{i=1}^{n} \\left[ y_i \\log(\\hat{p}_i) + (1 - y_i) \\log(1 - \\hat{p}_i) \\right]'}
          </MathFormula>
          <p>
            When the true label is 1, loss decreases as predicted probability
            approaches 1. When the true label is 0, loss decreases as predicted
            probability approaches 0. Confident mistakes are punished
            exponentially.
          </p>
          <LogLossExplorer />
          <p>
            Other metrics include <strong>accuracy</strong> (fraction of correct
            predictions), <strong>precision</strong> and <strong>recall</strong>{' '}
            (especially important for imbalanced classes), and{' '}
            <strong>AUC-ROC</strong> (area under the receiver operating
            characteristic curve, measuring ranking quality across all
            thresholds).
          </p>
        </ExplainerSection>

        <ExplainerSection id="learning" title="Learning Coefficients">
          <p>
            We find optimal weights by minimizing average log loss. Since there
            is no closed-form solution (unlike ordinary least squares), we use
            iterative optimization — most commonly <strong>gradient descent</strong>
            :
          </p>
          <MathFormula block>
            {'w \\leftarrow w - \\eta \\cdot \\frac{1}{n} \\sum_{i=1}^{n} (\\hat{p}_i - y_i) \\, x_i'}
          </MathFormula>
          <p>
            where <MathFormula>{'\\eta'}</MathFormula> is the learning rate. Each step nudges
            weights in the direction that reduces loss. Click the buttons below
            to run gradient descent steps and watch the S-curve fit the data.
          </p>
          <GradientDescentExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="interpretation" title="Interpretation">
          <p>
            One of logistic regression&apos;s strengths is interpretability. The
            coefficients relate to <strong>odds ratios</strong>. For a single
            feature <MathFormula>{'x_j'}</MathFormula>:
          </p>
          <MathFormula block>
            {'\\log\\left(\\frac{P(y=1)}{1 - P(y=1)}\\right) = w^\\top x + b'}
          </MathFormula>
          <p>
            A one-unit increase in <MathFormula>{'x_j'}</MathFormula> multiplies the odds of
            class 1 by <MathFormula>{'e^{w_j}'}</MathFormula>. If{' '}
            <MathFormula>{'w_j = 0.7'}</MathFormula>, the odds increase by a factor of{' '}
            <MathFormula>{'e^{0.7} \\approx 2.01'}</MathFormula> — roughly doubling the odds
            of the positive class, holding other features fixed.
          </p>
          <p>
            The sign of <MathFormula>{'w_j'}</MathFormula> tells you direction (positive
            association vs. negative), and the magnitude tells you strength on
            the log-odds scale. For categorical features, each level is
            typically one-hot encoded with its own coefficient.
          </p>
        </ExplainerSection>

        <ExplainerSection id="assumptions" title="Assumptions">
          <p>
            In statistical settings, logistic regression carries several
            assumptions. In machine learning practice, predictive performance on
            held-out data matters most:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Log-linear odds:</strong> Features combine linearly on the
              log-odds scale (the link function is logit).
            </li>
            <li>
              <strong>Independence:</strong> Observations are independent of one
              another.
            </li>
            <li>
              <strong>No perfect multicollinearity:</strong> Features should not
              be perfectly correlated.
            </li>
            <li>
              <strong>Large sample size:</strong> Maximum likelihood estimates
              are more reliable with sufficient data.
            </li>
          </ul>
          <p>
            When assumptions are violated, consider feature engineering,
            regularization (L1/L2), or alternative models. If the decision
            boundary is clearly non-linear, kernel methods or neural networks
            may fit better — see our{' '}
            <Link
              to="/support-vector-machines"
              className="text-primary font-medium hover:underline"
            >
              Support Vector Machines
            </Link>{' '}
            explainer.
          </p>
        </ExplainerSection>
      </ExplainerArticle>

      <footer className="border-border text-muted-foreground border-t px-6 py-8 text-center text-sm">
        <p>
          Inspired by{' '}
          <a
            href="https://mlu-explain.github.io/linear-regression/"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            MLU-Explain: Linear Regression
          </a>
        </p>
      </footer>
    </div>
  )
}
