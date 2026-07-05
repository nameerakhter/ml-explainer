import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'

import HingeLossExplorer from './-components/hinge-loss-explorer'
import HingeLossIntuitionDiagram from './-components/hinge-loss-intuition-diagram'
import KernelExplorer from './-components/kernel-explorer'
import KernelTrickDiagram from './-components/kernel-trick-diagram'
import MarginExplorer from './-components/margin-explorer'
import MarginStreetDiagram from './-components/margin-street-diagram'
import SoftMarginDialDiagram from './-components/soft-margin-dial-diagram'
import SoftMarginExplorer from './-components/soft-margin-explorer'
import SupportVectorFenceDiagram from './-components/support-vector-fence-diagram'
import SvmApproachDiagram from './-components/svm-approach-diagram'
import SvmUseCasesExplainer from './-components/svm-use-cases-explainer'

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
  { id: 'start-here', title: 'The Big Picture' },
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
        subtitle="Draw the line with the most breathing room — from plant disease apps to text filters"
        author="ML Explainer"
        date="June 2026"
      />

      <ExplainerArticle sections={SECTIONS}>
        <ExplainerSection id="start-here" title="The Big Picture">
          <p>
            You already met one way to draw a yes-or-no boundary in our{' '}
            <Link
              to="/logistic-regression"
              className="text-primary font-medium hover:underline"
            >
              logistic regression
            </Link>{' '}
            guide: fit a probability curve and pick a cutoff. A{' '}
            <strong>Support Vector Machine</strong> (SVM) asks a different
            question — not &quot;what percentage?&quot; but &quot;what is the
            <em>widest safe gap</em> between the two groups?&quot;
          </p>

          <ExplainerCallout variant="example" title="Plant disease detection (PlantVillage-style apps)">
            <p>
              Apps like PlantIX photograph a leaf and ask: healthy or diseased?
              The model might use two measurements — how yellow the leaf is (
              <MathFormula>{'x_1'}</MathFormula>) and how many dark spots appear (
              <MathFormula>{'x_2'}</MathFormula>). Each past photo is a dot on a
              chart. An SVM draws the line with the <strong>widest empty band</strong>{' '}
              between healthy and diseased clusters, then classifies new photos by
              which side they fall on.
            </p>
          </ExplainerCallout>

          <SvmApproachDiagram />

          <p>
            Many lines can separate two groups. The SVM picks the one that leaves
            the biggest <strong>margin</strong> — the empty street between
            classes. It predicts using a simple score:
          </p>
          <MathFormula block>
            {'f(x) = \\text{sign}(w^\\top x + b)'}
          </MathFormula>
          <p>
            Positive score → one class. Negative score → the other. No
            probability dial — just which side of the line you are on. (Some
            courses label classes +1/−1 instead of 0/1; the idea is identical.)
          </p>

          <ExplainerCallout variant="tip" title="Geometry over probability">
            <p>
              This makes SVMs great when you want a crisp boundary and care
              about <em>how confidently separated</em> your groups are, not
              &quot;73% chance.&quot; Fraud teams sometimes prefer logistic
              regression for audit trails; image and text classifiers often reach
              for SVMs when the data is separable and moderately sized.
            </p>
          </ExplainerCallout>
        </ExplainerSection>

        <ExplainerSection id="max-margin" title="The Widest Gap">
          <ExplainerCallout variant="analogy" title="A street between neighborhoods">
            <p>
              Picture two neighborhoods on a map. You want to build a road down
              the middle that stays as far as possible from houses on both
              sides. That road is the <strong>decision boundary</strong>. The
              distance from the road to the nearest house on each side is the{' '}
              <strong>margin</strong>. The SVM widens that street until houses
              on both sides pin it in place.
            </p>
          </ExplainerCallout>

          <MarginStreetDiagram />

          <p>
            Mathematically, the SVM maximizes margin width while keeping every
            training point on the correct side:
          </p>
          <MathFormula block>
            {'\\max_{w,b} \\; \\frac{2}{\\|w\\|} \\quad \\text{subject to} \\quad y_i(w^\\top x_i + b) \\geq 1 \\; \\forall i'}
          </MathFormula>
          <p>
            The constraint <MathFormula>{'y_i(w^\\top x_i + b) \\geq 1'}</MathFormula>{' '}
            means each leaf photo must land on the right side, at least one
            margin-width away from the line. Points sitting exactly on the
            dashed margin edges are the ones that lock the solution — we will
            meet them in the next section.
          </p>
          <p>
            Drag the slider below. A tilted line may still separate healthy from
            diseased leaves, but only one angle gives the widest street — that
            is the SVM&apos;s choice.
          </p>
          <MarginExplorer slope={slope} onSlopeChange={setSlope} />
        </ExplainerSection>

        <ExplainerSection id="support-vectors" title="The Points That Matter">
          <ExplainerCallout variant="analogy" title="Fence posts, not every tree in the forest">
            <p>
              Imagine a fence between two fields. Only the fence <em>posts</em>{' '}
              at the edge matter — moving a tree deep inside a field does not
              move the fence. <strong>Support vectors</strong> are those posts:
              the training examples sitting right on the margin edge.
            </p>
          </ExplainerCallout>

          <SupportVectorFenceDiagram />

          <p>
            Formally, support vectors are the points where{' '}
            <MathFormula>{'y_i(w^\\top x_i + b) = 1'}</MathFormula> — exactly
            one margin-width from the boundary. This sparsity is powerful:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              Delete a leaf photo that is comfortably on the correct side → the
              line does not move.
            </li>
            <li>
              Nudge a support vector → the entire boundary can shift.
            </li>
            <li>
              At prediction time, only support vectors matter — not the full
              training set. That keeps inference memory-efficient.
            </li>
          </ul>
          <p>
            In the chart above, support vectors are marked with orange rings.
            They are the only examples a hard-margin SVM truly listens to.
          </p>
        </ExplainerSection>

        <ExplainerSection id="soft-margin" title="When Data Overlaps">
          <p>
            Real leaf photos are messy. A slightly yellow healthy leaf might
            sit near a mildly spotted diseased one. A hard margin cannot fit —
            there is no line that separates everyone perfectly.
          </p>

          <SoftMarginDialDiagram />

          <p>
            The <strong>soft-margin</strong> SVM allows slack. Each point gets
            a non-negative slack variable <MathFormula>{'\\xi_i'}</MathFormula>{' '}
            measuring how much it is allowed to break the rules:
          </p>
          <MathFormula block>
            {'\\min_{w,b,\\xi} \\; \\frac{1}{2}\\|w\\|^2 + C \\sum_{i=1}^{n} \\xi_i'}
          </MathFormula>
          <p>
            <MathFormula>{'C'}</MathFormula> is the strictness dial:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Large <MathFormula>{'C'}</MathFormula></strong> — punish
              mistakes hard. Narrow margin; the model chases every outlier.
            </li>
            <li>
              <strong>Small <MathFormula>{'C'}</MathFormula></strong> — tolerate
              some overlap. Wider margin; the model prefers a simpler boundary
              that may generalize better on new photos.
            </li>
          </ul>
          <SoftMarginExplorer
            cParameter={cParameter}
            onCChange={setC}
          />
        </ExplainerSection>

        <ExplainerSection id="hinge-loss" title="Hinge Loss">
          <p>
            How does soft margin connect to training? Through{' '}
            <strong>hinge loss</strong> — the SVM&apos;s answer to log loss from
            logistic regression.
          </p>

          <HingeLossIntuitionDiagram />

          <MathFormula block>
            {'L_{\\text{hinge}} = \\max(0, \\; 1 - y_i \\cdot (w^\\top x_i + b))'}
          </MathFormula>
          <p>Read it in plain language:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              Point on the correct side with room to spare (margin ≥ 1)? Loss is{' '}
              <strong>zero</strong>. The model stops caring — just like support
              vectors define the fence and the rest fade out.
            </li>
            <li>
              Point inside the margin or on the wrong side? Loss grows linearly
              until the boundary moves to fix it.
            </li>
          </ul>
          <p>
            Log loss never hits exactly zero and gently pulls on every point.
            Hinge loss is flat for easy examples. That is why SVMs feel crisp
            and sparse compared to probability-fitting models.
          </p>
          <HingeLossExplorer />
        </ExplainerSection>

        <ExplainerSection id="kernels" title="Curved Boundaries">
          <p>
            So far the boundary is a straight line — fine when healthy and
            diseased leaves form two blobs. But some patterns are circular:
            diseased spots clustered in the center of an otherwise healthy-looking
            leaf ring. No single straight cut works.
          </p>

          <KernelTrickDiagram />

          <p>
            The <strong>kernel trick</strong> handles this without you manually
            inventing features like <MathFormula>{'x_1^2 + x_2^2'}</MathFormula>.
            It measures similarity between points in a higher-dimensional space,
            but computes it cheaply:
          </p>
          <MathFormula block>
            {'K(x_i, x_j) = \\phi(x_i)^\\top \\phi(x_j)'}
          </MathFormula>
          <p>
            The common <strong>RBF (Gaussian) kernel</strong> asks &quot;how
            close are these two points?&quot;:
          </p>
          <MathFormula block>
            {'K(x, x\') = \\exp\\left(-\\gamma \\|x - x\'\\|^2\\right)'}
          </MathFormula>
          <p>
            <MathFormula>{'\\gamma'}</MathFormula> (gamma) controls locality:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Large <MathFormula>{'\\gamma'}</MathFormula></strong> —
              each leaf photo only influences its neighborhood. Boundary can
              wiggle tightly around outliers (overfitting risk).
            </li>
            <li>
              <strong>Small <MathFormula>{'\\gamma'}</MathFormula></strong> —
              influence spreads wider. Smoother, gentler boundary that may miss
              fine detail but generalizes better.
            </li>
          </ul>
          <KernelExplorer gamma={gamma} onGammaChange={setGamma} />
        </ExplainerSection>

        <ExplainerSection id="when-to-use" title="When to Use SVM">
          <SvmUseCasesExplainer />

          <ExplainerCallout variant="example" title="Same vocabulary, different question">
            <p>
              SVMs, logistic regression, and{' '}
              <Link
                to="/linear-regression"
                className="text-primary font-medium hover:underline"
              >
                linear regression
              </Link>{' '}
              all use features, weights, bias, and a linear score{' '}
              <MathFormula>{'w^\\top x + b'}</MathFormula>. The difference is
              what they optimize: linear regression minimizes MSE for continuous
              targets; logistic regression minimizes log loss to fit
              probabilities; SVMs maximize margin (or balance margin vs.
              mistakes with hinge loss). Pick based on whether you need a number,
              percentages, or a robust geometric separator.
            </p>
          </ExplainerCallout>

          <p>
            Quick rule of thumb: if your data is moderately sized, classes are
            roughly separable, and you want a strong baseline without neural
            networks — try an SVM. If you need to explain &quot;why 87%&quot;
            to a human or regulator, start with{' '}
            <Link
              to="/logistic-regression"
              className="text-primary font-medium hover:underline"
            >
              logistic regression
            </Link>
            .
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
