import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'


import HingeLossExplorer from './-components/hinge-loss-explorer'
import KernelExplorer from './-components/kernel-explorer'
import MarginExplorer from './-components/margin-explorer'
import SoftMarginExplorer from './-components/soft-margin-explorer'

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
  { id: 'max-margin', title: 'The Widest Gap' },
  { id: 'support-vectors', title: 'The Points That Matter' },
  { id: 'soft-margin', title: 'When Data Overlaps' },
  { id: 'hinge-loss', title: 'Hinge Loss' },
  { id: 'kernels', title: 'Curved Boundaries' },
  { id: 'when-to-use', title: 'When to Use SVM' },
]

export const Route = createFileRoute('/_app/support-vector-machines/')({
  head: () => ({
    meta: [{ title: 'Support Vector Machines — ML Explainer' }],
  }),
  component: SupportVectorMachinesPage,
})

function SupportVectorMachinesPage() {
  const [slope, setSlope] = useState(0.85)
  const [cParameter, setC] = useState(1)
  const [gamma, setGamma] = useState(0.5)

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
              <BreadcrumbPage>Support Vector Machines</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ExplainerHero
        title="Support Vector Machines"
        subtitle="Find the line with the most breathing room"
        author="ML Explainer"
        date="June 2026"
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="start-here" title="Start Here">
          <p>
            You already know the setup from{' '}
            <Link
              to="/logistic-regression"
              className="text-primary font-medium hover:underline"
            >
              logistic regression
            </Link>
            : each example has features <MathFormula>{'x'}</MathFormula>, a
            label <MathFormula>{'y'}</MathFormula> (0 or 1), and a decision
            boundary where <MathFormula>{'w \\cdot x + b = 0'}</MathFormula>.
            Logistic regression picks that line by fitting probabilities. A{' '}
            <strong>Support Vector Machine</strong> (SVM) picks it a different
            way — by geometry.
          </p>
          <p>
            Imagine two groups of points on a page. Many lines can separate
            them. An SVM asks: <em>which line leaves the biggest gap on both
            sides?</em> That gap is the <strong>margin</strong>. The model
            predicts using the same score you have seen before:
          </p>
          <MathFormula block>
            {'f(x) = \\text{sign}(w^\\top x + b)'}
          </MathFormula>
          <p>
            If <MathFormula>{'w^\\top x + b \\geq 0'}</MathFormula>, predict
            class +1. Otherwise predict class −1. (Some courses use 0/1 labels;
            the idea is the same — one side of the line vs. the other.)
          </p>
          <p>
            Unlike logistic regression, a hard-margin SVM does not output a
            probability. It finds the widest street between classes and puts
            the line in the middle. Only the points near that street matter for
            training.
          </p>
        </ExplainerSection>

        <ExplainerSection id="max-margin" title="The Widest Gap">
          <p>
            When data is cleanly separable, you can draw many separating lines.
            The SVM picks the one with the <strong>maximum margin</strong> — the
            largest empty band between the two classes.
          </p>
          <p>
            Picture two parallel lines hugging each class. The decision boundary
            sits halfway between them. The SVM makes that band as wide as
            possible:
          </p>
          <MathFormula block>
            {'\\max_{w,b} \\; \\frac{2}{\\|w\\|} \\quad \\text{subject to} \\quad y_i(w^\\top x_i + b) \\geq 1 \\; \\forall i'}
          </MathFormula>
          <p>
            The rule <MathFormula>{'y_i(w^\\top x_i + b) \\geq 1'}</MathFormula>{' '}
            means every point must land on the correct side, at least one margin
            width away from the line. Points that sit exactly on those parallel
            edges are the ones that pin the solution in place.
          </p>
          <p>
            Drag the slider below. A tilted line may still separate the classes,
            but only one angle gives the widest margin — that is the SVM
            choice.
          </p>
          <MarginExplorer slope={slope} onSlopeChange={setSlope} />
        </ExplainerSection>

        <ExplainerSection id="support-vectors" title="The Points That Matter">
          <p>
            <strong>Support vectors</strong> are the training points sitting on
            the margin edges — where{' '}
            <MathFormula>{'y_i(w^\\top x_i + b) = 1'}</MathFormula>. They
            &quot;support&quot; the boundary, like posts holding up a fence.
          </p>
          <p>
            This is a useful property: points far from the boundary do not
            change the model. Remove a point that is comfortably on the correct
            side, and the line stays put. Move a support vector, and the line
            moves. At prediction time, only support vectors matter — not the
            full training set.
          </p>
          <p>
            In the chart above, support vectors are marked with orange rings.
            They are the only examples the hard-margin SVM truly listens to.
          </p>
        </ExplainerSection>

        <ExplainerSection id="soft-margin" title="When Data Overlaps">
          <p>
            Real data is messy. Points from different classes often overlap, or
            sit right on top of each other. A hard margin cannot fit — there is
            no line that separates everyone perfectly.
          </p>
          <p>
            The <strong>soft-margin</strong> SVM allows slack. Each point gets a
            non-negative slack variable <MathFormula>{'\\xi_i'}</MathFormula>{' '}
            that says &quot;how much this point is allowed to break the rules&quot;:
          </p>
          <MathFormula block>
            {'\\min_{w,b,\\xi} \\; \\frac{1}{2}\\|w\\|^2 + C \\sum_{i=1}^{n} \\xi_i'}
          </MathFormula>
          <p>
            Think of <MathFormula>{'C'}</MathFormula> as a strictness dial:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Large <MathFormula>{'C'}</MathFormula></strong> — punish
              mistakes hard. The margin narrows; the model tries hard to
              classify every point correctly.
            </li>
            <li>
              <strong>Small <MathFormula>{'C'}</MathFormula></strong> — allow
              more mistakes. The margin widens; the model prefers a simpler,
              more tolerant boundary.
            </li>
          </ul>
          <SoftMarginExplorer
            cParameter={cParameter}
            onCChange={setC}
          />
        </ExplainerSection>

        <ExplainerSection id="hinge-loss" title="Hinge Loss">
          <p>
            Soft margin connects to a loss function you can compare with log
            loss from logistic regression. For each point,{' '}
            <strong>hinge loss</strong> is:
          </p>
          <MathFormula block>
            {'L_{\\text{hinge}} = \\max(0, \\; 1 - y_i \\cdot (w^\\top x_i + b))'}
          </MathFormula>
          <p>
            Read it like this:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              If the point is on the correct side with room to spare (margin ≥
              1), loss is <strong>zero</strong>. The model stops caring about
              that point — just like support vectors define the boundary and
              the rest fade out.
            </li>
            <li>
              If the point sits inside the margin or on the wrong side, loss
              grows. The model is penalized until it moves the line.
            </li>
          </ul>
          <p>
            Log loss never hits exactly zero and pulls on every point a little.
            Hinge loss is flat for easy examples. That difference is why SVMs
            often feel crisp and sparse.
          </p>
          <HingeLossExplorer />
        </ExplainerSection>

        <ExplainerSection id="kernels" title="Curved Boundaries">
          <p>
            So far, the boundary is a straight line — same as logistic
            regression. But many datasets are not linearly separable. One
            circle inside another, for example, cannot be split by a single
            line.
          </p>
          <p>
            The <strong>kernel trick</strong> handles this without you having
            to engineer new features by hand. The idea: map points into a
            higher-dimensional space where a line <em>does</em> work, but compute
            distances cheaply with a kernel function:
          </p>
          <MathFormula block>
            {'K(x_i, x_j) = \\phi(x_i)^\\top \\phi(x_j)'}
          </MathFormula>
          <p>
            The common <strong>RBF (Gaussian) kernel</strong> measures how close
            two points are:
          </p>
          <MathFormula block>
            {'K(x, x\') = \\exp\\left(-\\gamma \\|x - x\'\\|^2\\right)'}
          </MathFormula>
          <p>
            <MathFormula>{'\\gamma'}</MathFormula> controls how local the
            influence is:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Large <MathFormula>{'\\gamma'}</MathFormula></strong> —
              each point only affects its neighborhood. The boundary can wiggle
              (risk of overfitting).
            </li>
            <li>
              <strong>Small <MathFormula>{'\\gamma'}</MathFormula></strong> —
              smoother boundary, more like a gentle hill.
            </li>
          </ul>
          <KernelExplorer gamma={gamma} onGammaChange={setGamma} />
        </ExplainerSection>

        <ExplainerSection id="when-to-use" title="When to Use SVM">
          <p>SVMs shine when:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              You have many features but not a huge number of examples (text
              with bag-of-words is a classic case).
            </li>
            <li>
              You want a clear maximum-margin boundary and only need a yes/no
              answer, not a probability.
            </li>
            <li>
              The classes are separable — or nearly so — and a kernel can
              capture the shape of the boundary.
            </li>
          </ul>
          <p>Consider something else when:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              You need calibrated probabilities out of the box —{' '}
              <Link
                to="/logistic-regression"
                className="text-primary font-medium hover:underline"
              >
                logistic regression
              </Link>{' '}
              is the natural fit.
            </li>
            <li>
              The dataset is very large. Training can scale between{' '}
              <MathFormula>{'O(n^2)'}</MathFormula> and{' '}
              <MathFormula>{'O(n^3)'}</MathFormula>, which gets slow fast.
            </li>
            <li>
              You need to explain each feature&apos;s effect on the outcome.
              Logistic weights read more directly.
            </li>
          </ul>
          <p>
            Both models share the same vocabulary — features, weights, bias, a
            linear score <MathFormula>{'w^\\top x + b'}</MathFormula>, and
            gradient-based or convex optimization to find good values. The
            difference is the question they optimize: probabilities and log loss
            vs. margin width and hinge loss.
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
