import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'

import ClassificationPipelineDiagram from './-components/classification-pipeline-diagram'
import DecisionBoundaryExplorer from './-components/decision-boundary-explorer'
import GradientDescentAnalogyDiagram from './-components/gradient-descent-analogy-diagram'
import GradientDescentExplorer from './-components/gradient-descent-explorer'
import LogLossExplorer from './-components/log-loss-explorer'
import MetricsExplainer from './-components/metrics-explainer'
import OddsRatioDiagram from './-components/odds-ratio-diagram'
import SigmoidConfidenceDiagram from './-components/sigmoid-confidence-diagram'
import SigmoidExplorer from './-components/sigmoid-explorer'
import ThresholdDiagram from './-components/threshold-diagram'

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
  { id: 'sigmoid', title: 'The Sigmoid' },
  { id: 'decision-boundary', title: 'Decision Boundary' },
  { id: 'evaluation', title: 'Grading the Model' },
  { id: 'learning', title: 'How It Learns' },
  { id: 'interpretation', title: 'Reading the Coefficients' },
  { id: 'assumptions', title: 'When It Works' },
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
        subtitle="Learn how apps decide yes-or-no — starting with your spam folder"
        author="ML Explainer"
        date="June 2026"
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="introduction" title="The Big Picture">
          <p>
            Every day, software makes thousands of small yes-or-no calls: Is this
            email spam? Will this loan applicant default? Does this X-ray look
            abnormal? <strong>Logistic regression</strong> is one of the simplest
            and most widely used ways to automate those decisions.
          </p>

          <ExplainerCallout variant="example" title="Gmail's spam filter">
            <p>
              When an email arrives, Gmail does not read it like a person. It
              measures things it <em>can</em> count — how long the message is,
              how many links it contains, whether the sender is on a blocklist.
              Logistic regression combines those numbers into a single{' '}
              <strong>probability</strong>: &quot;87% chance this is spam.&quot;
              If that probability crosses a cutoff (usually 50%), the email lands
              in Spam.
            </p>
          </ExplainerCallout>

          <ClassificationPipelineDiagram />

          <p>
            Despite the word &quot;regression&quot; in the name, this is a{' '}
            <strong>classification</strong> algorithm. It does not predict a
            dollar amount or a temperature — it predicts which of two buckets
            something belongs in (spam vs. inbox, fraud vs. legit, sick vs.
            healthy).
          </p>

          <ExplainerCallout variant="tip" title="Probability, not certainty">
            <p>
              The output is always between 0% and 100%. That is useful because
              real decisions are rarely black-and-white. A bank might auto-approve
              loans below 10% default risk, send 10–40% to a human reviewer, and
              auto-reject above 40%. Logistic regression gives you that graded
              confidence; the final yes/no is just a policy choice on top.
            </p>
          </ExplainerCallout>

          <p>
            Under the hood, the model builds a weighted score from your features,
            then passes it through a sigmoid function to squash it into a
            probability:
          </p>
          <MathFormula block>
            {'P(y=1 \\mid x) = \\sigma(w^\\top x + b) = \\frac{1}{1 + e^{-(w^\\top x + b)}}'}
          </MathFormula>
          <p>In plain language:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <MathFormula>{'x'}</MathFormula> — the inputs you measure (email
              length, credit score, age)
            </li>
            <li>
              <MathFormula>{'w'}</MathFormula> — how much each input pushes toward
              &quot;yes&quot; (learned from past examples)
            </li>
            <li>
              <MathFormula>{'b'}</MathFormula> — a baseline tendency before looking
              at features (like a default guess)
            </li>
            <li>
              <MathFormula>{'\\sigma'}</MathFormula> — the sigmoid, which converts
              any score into a 0–1 probability (covered next)
            </li>
          </ul>
        </ExplainerSection>

        <ExplainerSection id="sigmoid" title="The Sigmoid Function">
          <ExplainerCallout variant="analogy" title="A confidence dial">
            <p>
              Imagine a volume knob that only turns from 0% to 100% — never
              below zero, never above 100%. The sigmoid is that knob. You feed
              it a raw score (which could be −500 or +500), and it smoothly maps
              it to a believable percentage.
            </p>
          </ExplainerCallout>

          <SigmoidConfidenceDiagram />

          <p>
            Without the sigmoid, a linear score could say &quot;spam probability =
            1.7&quot; or &quot;−0.3&quot; — neither makes sense as a percentage.
            The sigmoid fixes that:
          </p>
          <MathFormula block>{'\\sigma(z) = \\frac{1}{1 + e^{-z}}'}</MathFormula>
          <p>
            where <MathFormula>{'z = w \\cdot x + b'}</MathFormula> is the raw
            score. When the score is strongly negative, output nears 0%. When it
            is strongly positive, output nears 100%. At exactly zero, you get
            50% — a coin flip.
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
            Let&apos;s stick with our running example: sorting emails as spam or
            not spam based on message length. Each dot below is one email — blue
            for inbox, red for spam. The S-curve is the model&apos;s predicted
            probability at every possible length.
          </p>

          <ThresholdDiagram />

          <p>
            The vertical dashed line is the <strong>decision boundary</strong>{' '}
            — the email length where the model says &quot;50% spam.&quot; Emails
            shorter than that tend toward inbox; longer ones toward spam. Drag
            the sliders below to see how weight and bias move that line.
          </p>

          <ExplainerCallout variant="analogy" title="Drawing a line in the sand">
            <p>
              Weight controls how steeply probability rises as emails get longer
              — like tilting a ramp. Bias slides the whole ramp left or right
              without changing the tilt. A weight of zero means the model ignores
              length entirely; a good fit places the boundary where most blues sit
              on one side and most reds on the other.
            </p>
          </ExplainerCallout>

          <DecisionBoundaryExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="evaluation" title="Grading the Model">
          <p>
            Training a model is only half the job — you also need to know if it
            is any good. We use a <strong>loss function</strong> while training
            (to tell the model how wrong it is) and separate <strong>metrics</strong>{' '}
            afterward (to report performance to humans).
          </p>

          <ExplainerCallout variant="analogy" title="Log loss = punishing overconfidence">
            <p>
              Log loss is like a strict teacher who cares not just whether you
              got the answer wrong, but how confidently wrong you were. Predict
              &quot;99% spam&quot; on a real inbox email? That hurts much more
              than predicting &quot;55% spam.&quot; Correct but timid guesses
              (60% when it really is spam) are forgiven more easily.
            </p>
          </ExplainerCallout>

          <MathFormula block>
            {'\\mathcal{L} = -\\frac{1}{n} \\sum_{i=1}^{n} \\left[ y_i \\log(\\hat{p}_i) + (1 - y_i) \\log(1 - \\hat{p}_i) \\right]'}
          </MathFormula>

          <LogLossExplorer />

          <MetricsExplainer />

          <p>
            Which metric matters depends on the product. A spam filter usually
            wants high <strong>recall</strong> (catch spam even if a few legit
            emails get flagged). A cancer screening test might prioritize{' '}
            <strong>precision</strong> (do not alarm patients unnecessarily).
            There is no single &quot;best&quot; number — it depends on what
            mistake is costlier.
          </p>
        </ExplainerSection>

        <ExplainerSection id="learning" title="How It Learns">
          <ExplainerCallout variant="analogy" title="Walking downhill in the fog">
            <p>
              Unlike{' '}
              <Link
                to="/linear-regression"
                className="text-primary font-medium hover:underline"
              >
                linear regression
              </Link>
              , there is no one-shot formula to find the best weights. Instead,
              the model starts with a bad guess and repeatedly asks: &quot;If I
              nudge weight a tiny bit this way, does my error go down?&quot;
              That is <strong>gradient descent</strong> — taking small steps
              downhill on a loss landscape until you reach a valley.
            </p>
          </ExplainerCallout>

          <GradientDescentAnalogyDiagram />

          <p>
            Each step updates the weights using the average error across all
            training emails:
          </p>
          <MathFormula block>
            {'w \\leftarrow w - \\eta \\cdot \\frac{1}{n} \\sum_{i=1}^{n} (\\hat{p}_i - y_i) \\, x_i'}
          </MathFormula>
          <p>
            <MathFormula>{'\\eta'}</MathFormula> (eta) is the <strong>learning
            rate</strong> — step size. Too big and you overshoot the best
            answer; too small and learning takes forever. Libraries like scikit-learn
            pick sensible defaults, but the interactive demo below lets you watch
            the curve snap into place step by step.
          </p>

          <GradientDescentExplorer
            weight={weight}
            bias={bias}
            onWeightChange={setWeight}
            onBiasChange={setBias}
          />
        </ExplainerSection>

        <ExplainerSection id="interpretation" title="Reading the Coefficients">
          <p>
            One reason logistic regression stays popular in industry: you can
            explain <em>why</em> the model decided something. Each weight tells
            you how a feature pushes the outcome, holding everything else fixed.
          </p>

          <OddsRatioDiagram />

          <p>
            Formally, the model assumes features combine linearly on the{' '}
            <strong>log-odds</strong> scale — log-odds being another way to
            express probability (odds = P / (1 − P)):
          </p>
          <MathFormula block>
            {'\\log\\left(\\frac{P(y=1)}{1 - P(y=1)}\\right) = w \\cdot x + b'}
          </MathFormula>
          <p>
            A positive weight means &quot;more of this feature → more likely
            yes.&quot; A negative weight means the opposite. The magnitude tells
            you strength. For categorical features (like country or device type),
            each category gets its own weight after one-hot encoding.
          </p>

          <ExplainerCallout variant="example" title="Stripe Radar and fraud scores">
            <p>
              Payment fraud systems often use logistic regression (or close
              cousins) because compliance teams need to audit decisions. &quot;This
              charge scored 0.82 because IP country mismatch (+0.4), unusual
              purchase amount (+0.3), and new device (+0.12)&quot; is actionable.
              Black-box models can be accurate but harder to defend to a customer
              or regulator.
            </p>
          </ExplainerCallout>
        </ExplainerSection>

        <ExplainerSection id="assumptions" title="When It Works — and When It Doesn't">
          <p>
            Logistic regression is a workhorse, not a magic wand. It shines when
            the relationship between features and log-odds is roughly linear and
            you have enough labeled examples. Here is where it tends to break
            down:
          </p>
          <ul className="list-disc space-y-3 pl-6">
            <li>
              <strong>Non-linear patterns:</strong> If spam length matters only
              in a U-shape (very short <em>and</em> very long emails are
              suspicious), a single straight-line relationship will struggle.
              Try feature engineering (e.g. x²) or models that handle curves natively.
            </li>
            <li>
              <strong>Correlated features:</strong> If &quot;number of links&quot;
              and &quot;number of exclamation marks&quot; always move together,
              the model cannot cleanly separate their effects. Regularization (L1/L2)
              or dropping redundant features helps.
            </li>
            <li>
              <strong>Too little data:</strong> With only 20 labeled emails, any
              model will overfit. Logistic regression needs enough examples to
              estimate each weight reliably.
            </li>
            <li>
              <strong>Imbalanced classes:</strong> When 99% of emails are legit,
              a model that always predicts &quot;not spam&quot; looks 99%
              accurate but catches zero spam. Use precision/recall, not accuracy
              alone.
            </li>
          </ul>

          <ExplainerCallout variant="tip" title="When to reach for something else">
            <p>
              If classes are separable by a curved boundary (think of red and
              blue dots wrapped around each other), logistic regression will
              struggle no matter how much you tune it. That is when kernel methods
              or neural networks earn their keep — see our{' '}
              <Link
                to="/support-vector-machines"
                className="text-primary font-medium hover:underline"
              >
                Support Vector Machines
              </Link>{' '}
              explainer for a geometric alternative.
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
