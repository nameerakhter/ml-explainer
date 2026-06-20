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
  { id: 'introduction', title: 'Introduction' },
  { id: 'max-margin', title: 'Maximum Margin' },
  { id: 'support-vectors', title: 'Support Vectors' },
  { id: 'soft-margin', title: 'Soft Margin' },
  { id: 'hinge-loss', title: 'Hinge Loss' },
  { id: 'kernels', title: 'Kernel Trick' },
  { id: 'when-to-use', title: 'When To Use SVM' },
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
        subtitle="A Visual Introduction To Maximum-Margin Classification"
        author="ML Explainer"
        date="June 2026"
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="introduction" title="Introduction">
          <p>
            Support Vector Machines (SVMs) are supervised learning models used
            for classification and regression. For classification, an SVM finds
            the hyperplane that <strong>maximizes the margin</strong> — the
            distance between the decision boundary and the nearest data points
            from each class.
          </p>
          <p>
            Unlike logistic regression, which models probabilities, a hard-margin
            SVM focuses purely on geometry: it cares about the points closest to
            the boundary (support vectors) and ignores well-classified points
            farther away.
          </p>
          <p>For a linear SVM in two dimensions, the decision function is:</p>
          <MathFormula block>
            {'f(x) = \\text{sign}(w^\\top x + b)'}
          </MathFormula>
          <p>
            The model predicts class +1 when <MathFormula>{'w^\\top x + b \\geq 0'}</MathFormula>{' '}
            and class −1 otherwise. The goal is to find <MathFormula>{'w'}</MathFormula> and{' '}
            <MathFormula>{'b'}</MathFormula> such that the margin is as wide as possible while
            still separating the classes.
          </p>
        </ExplainerSection>

        <ExplainerSection id="max-margin" title="Maximum Margin">
          <p>
            Given linearly separable data, infinitely many hyperplanes can
            separate the classes. The SVM picks the one with the{' '}
            <strong>maximum margin</strong> — the largest possible gap between
            parallel hyperplanes that touch each class:
          </p>
          <MathFormula block>
            {'\\max_{w,b} \\; \\frac{2}{\\|w\\|} \\quad \\text{subject to} \\quad y_i(w^\\top x_i + b) \\geq 1 \\; \\forall i'}
          </MathFormula>
          <p>
            The constraints <MathFormula>{'y_i(w^\\top x_i + b) \\geq 1'}</MathFormula> require
            every point to lie on the correct side of its margin boundary, at
            least distance <MathFormula>{'1/\\|w\\|'}</MathFormula> from the decision
            hyperplane.
          </p>
          <MarginExplorer slope={slope} onSlopeChange={setSlope} />
        </ExplainerSection>

        <ExplainerSection id="support-vectors" title="Support Vectors">
          <p>
            <strong>Support vectors</strong> are the training points that lie
            exactly on the margin boundaries (where{' '}
            <MathFormula>{'y_i(w^\\top x_i + b) = 1'}</MathFormula>). They are the only points
            that matter for defining the solution — removing any non-support
            vector does not change the model. Adding or moving a support vector
            does.
          </p>
          <p>
            In the visualization above, support vectors are highlighted with
            orange rings. They &quot;support&quot; the decision boundary — like
            tent poles holding up the separating hyperplane. This sparsity makes
            SVMs memory-efficient at inference time: predictions depend only on
            support vectors, not the full training set.
          </p>
        </ExplainerSection>

        <ExplainerSection id="soft-margin" title="Soft Margin">
          <p>
            Real data is rarely perfectly separable. The <strong>soft-margin</strong>{' '}
            SVM relaxes the hard constraints by introducing slack variables{' '}
            <MathFormula>{'\\xi_i \\geq 0'}</MathFormula> that allow points to violate the
            margin or even be misclassified:
          </p>
          <MathFormula block>
            {'\\min_{w,b,\\xi} \\; \\frac{1}{2}\\|w\\|^2 + C \\sum_{i=1}^{n} \\xi_i'}
          </MathFormula>
          <p>
            The parameter <MathFormula>{'C > 0'}</MathFormula> controls the trade-off: large{' '}
            <MathFormula>{'C'}</MathFormula> penalizes violations heavily (narrow margin, fewer
            errors); small <MathFormula>{'C'}</MathFormula> tolerates more violations (wider
            margin, more errors). This is the primary regularization knob for
            SVMs.
          </p>
          <SoftMarginExplorer
            cParameter={cParameter}
            onCChange={setC}
          />
        </ExplainerSection>

        <ExplainerSection id="hinge-loss" title="Hinge Loss">
          <p>
            The soft-margin objective can be expressed with the{' '}
            <strong>hinge loss</strong>, which measures how badly a point
            violates the margin:
          </p>
          <MathFormula block>
            {'L_{\\text{hinge}} = \\max(0, \\; 1 - y_i \\cdot (w^\\top x_i + b))'}
          </MathFormula>
          <p>
            If a point has margin ≥ 1 (correctly classified with room to
            spare), loss is zero. If it falls inside the margin or on the wrong
            side, loss grows linearly. Compare this to logistic regression&apos;s
            log loss, which never reaches exactly zero and penalizes all points
            (not just those near the boundary).
          </p>
          <HingeLossExplorer />
        </ExplainerSection>

        <ExplainerSection id="kernels" title="Kernel Trick">
          <p>
            When data is not linearly separable, we map features into a
            higher-dimensional space where a linear separator exists, without
            computing the transformation explicitly. The <strong>kernel trick</strong>{' '}
            replaces dot products with a kernel function:
          </p>
          <MathFormula block>
            {'K(x_i, x_j) = \\phi(x_i)^\\top \\phi(x_j)'}
          </MathFormula>
          <p>
            The most common kernel is the <strong>Radial Basis Function (RBF)</strong>
            , also called the Gaussian kernel:
          </p>
          <MathFormula block>
            {'K(x, x\') = \\exp\\left(-\\gamma \\|x - x\'\\|^2\\right)'}
          </MathFormula>
          <p>
            <MathFormula>{'\\gamma'}</MathFormula> controls the influence radius of each
            training point. Large <MathFormula>{'\\gamma'}</MathFormula> creates a complex,
            wiggly boundary (risk of overfitting); small{' '}
            <MathFormula>{'\\gamma'}</MathFormula> yields a smoother boundary.
          </p>
          <KernelExplorer gamma={gamma} onGammaChange={setGamma} />
        </ExplainerSection>

        <ExplainerSection id="when-to-use" title="When To Use SVM">
          <p>SVMs work well when:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              The number of features is large relative to the number of samples
              (e.g., text classification with bag-of-words).
            </li>
            <li>
              You need a clear maximum-margin decision boundary and care about
              support vector sparsity.
            </li>
            <li>
              Data is non-linear and you can use an appropriate kernel (RBF,
              polynomial).
            </li>
          </ul>
          <p>SVMs may be less ideal when:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              You need calibrated probability outputs (use logistic regression or
              Platt scaling on SVM outputs).
            </li>
            <li>
              The dataset is very large — training complexity scales between{' '}
              <MathFormula>{'O(n^2)'}</MathFormula> and <MathFormula>{'O(n^3)'}</MathFormula> for standard
              solvers.
            </li>
            <li>
              Interpretability of individual feature effects matters (logistic
              regression coefficients are more direct).
            </li>
          </ul>
          <p>
            For probability-based binary classification with interpretable
            coefficients, see our{' '}
            <Link
              to="/logistic-regression"
              className="text-primary font-medium hover:underline"
            >
              Logistic Regression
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
