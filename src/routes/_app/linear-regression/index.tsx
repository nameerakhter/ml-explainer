import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'

import CoefficientSlopeDiagram from './-components/coefficient-slope-diagram'
import GradientDescentExplorer from './-components/gradient-descent-explorer'
import LineFitExplorer from './-components/line-fit-explorer'
import MseLossDiagram from './-components/mse-loss-diagram'
import MseLossExplorer from './-components/mse-loss-explorer'
import NormalEquationDiagram from './-components/normal-equation-diagram'
import RegressionMetricsExplainer from './-components/regression-metrics-explainer'
import RegressionPipelineDiagram from './-components/regression-pipeline-diagram'
import ResidualsDiagram from './-components/residuals-diagram'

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

const SECTIONS = [
  { id: 'introduction', title: 'The Big Picture' },
  { id: 'the-line', title: 'Fitting a Line' },
  { id: 'loss', title: 'Measuring Error' },
  { id: 'learning', title: 'How It Learns' },
  { id: 'evaluation', title: 'Grading the Model' },
  { id: 'interpretation', title: 'Reading the Coefficients' },
  { id: 'assumptions', title: 'When It Works' },
]

export const Route = createFileRoute('/_app/linear-regression/')({
  head: () => ({ meta: [{ title: 'Linear Regression — ML Explainer' }] }),
  component: LinearRegressionPage,
})

function LinearRegressionPage() {
  const [weight, setWeight] = useState(0.5)
  const [bias, setBias] = useState(0.4)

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
              <BreadcrumbPage>Linear Regression</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        title="Linear Regression"
        subtitle="Learn how apps predict numbers — starting with home prices"
        author="ML Explainer"
        date="July 2026"
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="introduction" title="The Big Picture">
          <p>
            Not every prediction is yes-or-no. Sometimes software needs a
            number: What will this house sell for? How many customers will show
            up next week? How much energy will this building use?{' '}
            <strong>Linear regression</strong> is the classic starting point
            for those continuous forecasts.
          </p>

          <ExplainerCallout variant="example" title="Zillow-style price estimates">
            <p>
              When you look up a home&apos;s estimated value, the model does not
              read the listing like a human. It measures things it{' '}
              <em>can</em> count — square footage, number of bedrooms, year
              built, neighborhood stats. Linear regression combines those numbers
              into a single <strong>dollar prediction</strong>: &quot;This
              1,800 sq ft home is worth about $385,000.&quot; No probability
              dial, no spam folder — just a number on a line.
            </p>
          </ExplainerCallout>

          <RegressionPipelineDiagram />

          <p>
            This is true <strong>regression</strong> — predicting a continuous
            quantity. It shares DNA with{' '}
            <Link
              to="/logistic-regression"
              className="text-primary font-medium hover:underline"
            >
              logistic regression
            </Link>{' '}
            (same weighted score <MathFormula>{'w^\\top x + b'}</MathFormula>),
            but skips the sigmoid and outputs the score directly as the
            prediction.
          </p>

          <ExplainerCallout variant="tip" title="A number, not a bucket">
            <p>
              The output can be any value on the number line — $200k, $385k,
              $1.2M. That is useful when decisions depend on magnitude: a
              $20k pricing error matters more on a $200k home than a $2M one.
              Linear regression gives you that continuous estimate; business
              rules (round to nearest $5k, cap at market max) sit on top.
            </p>
          </ExplainerCallout>

          <p>
            Under the hood, the model draws the best straight line through past
            examples:
          </p>
          <MathFormula block>{'\\hat{y} = w^\\top x + b'}</MathFormula>
          <p>In plain language:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <MathFormula>{'x'}</MathFormula> — the inputs you measure (home
              size, bedrooms, walk score)
            </li>
            <li>
              <MathFormula>{'w'}</MathFormula> — how much each input moves the
              prediction (learned from past sales)
            </li>
            <li>
              <MathFormula>{'b'}</MathFormula> — a baseline prediction before
              looking at features (the intercept)
            </li>
            <li>
              <MathFormula>{'\\hat{y}'}</MathFormula> — the predicted price,
              temperature, or demand
            </li>
          </ul>
        </ExplainerSection>

        <ExplainerSection id="the-line" title="Fitting a Line">
          <p>
            Let&apos;s stick with our running example: predicting home prices
            from size. Each dot below is a sold home. The line is the
            model&apos;s guess at every possible size — drag the sliders to see
            how slope and intercept change the fit.
          </p>

          <ResidualsDiagram />

          <p>
            The dashed vertical segments are <strong>residuals</strong> — how
            far each real price sits above or below the line. A good model keeps
            those gaps small and scattered randomly, not systematically above or
            below.
          </p>

          <ExplainerCallout variant="analogy" title="Stretching a rubber band through points">
            <p>
              Weight controls the tilt of the line — like rotating a ruler on a
              pivot. Bias slides the whole line up or down without changing the
              angle. A weight of zero means size does not matter; the model
              predicts the same price for every home. A good fit threads the
              line through the cloud so residuals balance out.
            </p>
          </ExplainerCallout>

          <LineFitExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="loss" title="Measuring Error">
          <p>
            How do we define &quot;best line&quot;? By minimizing prediction
            error across all training homes. The standard choice is{' '}
            <strong>mean squared error</strong> (MSE) — average the squared
            gaps between real prices and predictions.
          </p>

          <ExplainerCallout variant="analogy" title="MSE = punishing big misses harder">
            <p>
              MSE is like a landlord who forgives being $50 off on rent but
              fury at being $5,000 off. Squaring the error means a $100k miss
              counts 100× more than a $10k miss. That pushes the line to fix
              the worst outliers first.
            </p>
          </ExplainerCallout>

          <MseLossDiagram />

          <MathFormula block>
            {'\\mathcal{L} = \\frac{1}{n} \\sum_{i=1}^{n} (\\hat{y}_i - y_i)^2 = \\frac{1}{n} \\sum_{i=1}^{n} (w \\cdot x_i + b - y_i)^2'}
          </MathFormula>

          <MseLossExplorer />

          <p>
            MSE is differentiable and has a unique minimum for simple linear
            regression — a smooth bowl with one bottom. That is why both
            gradient descent and the closed-form normal equation reliably find
            the same answer.
          </p>
        </ExplainerSection>

        <ExplainerSection id="learning" title="How It Learns">
          <ExplainerCallout variant="analogy" title="Two paths to the same valley">
            <p>
              Linear regression is special: you can either walk downhill step by
              step (gradient descent) or jump straight to the bottom with
              algebra (the normal equation). Logistic regression only has the
              walking option — there is no one-shot formula for the best
              weights.
            </p>
          </ExplainerCallout>

          <NormalEquationDiagram />

          <p>
            Gradient descent updates weights using the average error across all
            training homes:
          </p>
          <MathFormula block>
            {'w \\leftarrow w - \\eta \\cdot \\frac{1}{n} \\sum_{i=1}^{n} (\\hat{y}_i - y_i) \\, x_i'}
          </MathFormula>
          <p>
            <MathFormula>{'\\eta'}</MathFormula> (eta) is the{' '}
            <strong>learning rate</strong> — step size. Because MSE is convex,
            a reasonable rate converges reliably. The interactive demo below
            lets you watch the line snap into place — or hit &quot;Normal
            equation&quot; to teleport to the optimum.
          </p>

          <GradientDescentExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="evaluation" title="Grading the Model">
          <p>
            Training a model is only half the job — you also need to know if
            the predictions are useful. We use MSE while training (to tell the
            model how wrong it is) and separate <strong>metrics</strong>{' '}
            afterward (to report performance to humans).
          </p>

          <RegressionMetricsExplainer />

          <p>
            Which metric matters depends on the product. A home valuation tool
            might care about <strong>RMSE in dollars</strong> (typical pricing
            error). A demand forecaster might prioritize{' '}
            <strong>R²</strong> (how much variance is explained). A model with
            patterned residuals — curving up on large homes — signals missing
            features or non-linearity, even if R² looks decent.
          </p>
        </ExplainerSection>

        <ExplainerSection id="interpretation" title="Reading the Coefficients">
          <p>
            One reason linear regression stays popular in industry: you can
            explain <em>why</em> the model predicted a number. Each weight tells
            you how a feature moves the outcome, holding everything else
            fixed.
          </p>

          <CoefficientSlopeDiagram />

          <p>
            Formally, the model assumes features combine linearly:
          </p>
          <MathFormula block>
            {'\\hat{y} = w_1 x_1 + w_2 x_2 + \\cdots + b'}
          </MathFormula>
          <p>
            A positive weight means &quot;more of this feature → higher
            prediction.&quot; A negative weight means the opposite. The
            magnitude tells you strength per unit. For categorical features
            (like neighborhood), each category gets its own weight after
            one-hot encoding.
          </p>

          <ExplainerCallout variant="example" title="Appraisal audits and fair lending">
            <p>
              Mortgage and appraisal systems often use interpretable regression
              models because regulators ask: &quot;Why was this home valued
              $40k below the offer?&quot; &quot;Size added $28k, age subtracted
              $12k, and the baseline was $320k&quot; is auditable. Black-box
              models can be accurate but harder to defend in a dispute.
            </p>
          </ExplainerCallout>
        </ExplainerSection>

        <ExplainerSection id="assumptions" title="When It Works — and When It Doesn't">
          <p>
            Linear regression is a workhorse, not a magic wand. It shines when
            the relationship between features and the target is roughly linear
            and you have enough examples. Here is where it tends to break down:
          </p>
          <ul className="list-disc space-y-3 pl-6">
            <li>
              <strong>Non-linear patterns:</strong> If price rises slowly for
              small homes but skyrockets for mansions, a single straight line
              will underprice luxury properties. Try polynomial features (e.g.
              x²) or models that handle curves natively.
            </li>
            <li>
              <strong>Outliers:</strong> MSE squares errors, so one $10M
              mansion can yank the whole line. Robust alternatives (Huber loss,
              MAE minimization) or outlier removal help.
            </li>
            <li>
              <strong>Correlated features:</strong> If &quot;square footage&quot;
              and &quot;number of rooms&quot; always move together, the model
              cannot cleanly separate their effects. Regularization (Ridge/Lasso)
              or dropping redundant features helps.
            </li>
            <li>
              <strong>Extrapolation risk:</strong> Predicting a 5,000 sq ft home
              from data that only includes 800–2,000 sq ft homes is guessing
              outside the training range. The line keeps going forever — reality
              may not.
            </li>
          </ul>

          <ExplainerCallout variant="tip" title="When to reach for something else">
            <p>
              If you need yes-or-no decisions with calibrated probabilities,
              switch to{' '}
              <Link
                to="/logistic-regression"
                className="text-primary font-medium hover:underline"
              >
                logistic regression
              </Link>
              . If classes are separable and you want a crisp geometric
              boundary, try{' '}
              <Link
                to="/support-vector-machines"
                className="text-primary font-medium hover:underline"
              >
                support vector machines
              </Link>
              . Linear regression is for when the answer is a number.
            </p>
          </ExplainerCallout>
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
