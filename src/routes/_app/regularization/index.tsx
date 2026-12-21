import { createFileRoute } from '@tanstack/react-router'

import ConstraintShapesExplorer from './-components/constraint-shapes-explorer'
import LambdaExplorer from './-components/lambda-explorer'

import {
  Analogy,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  QuickCheck,
  Tex,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/regularization/')({
  head: () => ({ meta: [{ title: 'Regularization (L1 & L2) — ML Explainer' }] }),
  component: RegularizationPage,
})

function RegularizationPage() {
  return (
    <LessonLayout
      slug="regularization"
      intro="Keep a flexible model, but charge it for every wild knob."
      recap={[
        'explain regularization as training error plus a price on large weights',
        'predict what a tiny and a huge λ do to the curve and to the errors',
        'tell L1 (exact zeros, feature selection) from L2 (shrinks everything)',
        'pick λ with validation data, after scaling the features',
      ]}
    >
      <LessonSection id="the-question" title="The real question">
        <p>
          In <LessonLink slug="overfitting" />, a degree-12 curve on 15 days of ice-cream sales went
          wild. It hit the training days and missed future days by hundreds of cups. One fix was to
          pick a lower degree. But choosing the degree is a blunt tool: you can only take whole
          bends away.
        </p>
        <p>
          Is there a gentler way? Can we keep all 12 bends available, and still stop the curve from
          using them to chase noise?
        </p>
        <Analogy title="A spending limit">
          <p>
            Give a teenager a credit card with no limit and they may buy everything they see. Give
            them a monthly budget and they buy only what matters most. Regularization gives the
            model a budget for its weights. It can still bend, but each big weight costs something,
            so it only spends where the data really asks for it.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="a-price-on-wiggles" title="A price on wiggles">
        <p>
          A wild curve needs huge weights. In our degree-12 fit with almost no penalty, some weights
          are in the thousands: big positive and negative terms that nearly cancel, except where
          they swing the curve up to a training dot. A calm curve gets by with small weights.
        </p>
        <p>
          So we change what training minimizes. Instead of only “miss the training days as little
          as possible”, the model minimizes:
        </p>
        <p className="bg-muted/50 rounded-lg px-4 py-3 text-center font-medium">
          training error + λ × (size of the weights)
        </p>
        <p>
          This is{' '}
          <KeyTerm id="regularization">
            regularization
          </KeyTerm>
          . The number <strong>λ</strong> (lambda) is the{' '}
          <KeyTerm id="penalty-strength">
            penalty strength
          </KeyTerm>
          . It is a{' '}
          <KeyTerm id="hyperparameter">
            hyperparameter
          </KeyTerm>
          : you pick it; training does not.
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>L2 (ridge)</strong> measures size as the sum of squared weights.
          </li>
          <li>
            <strong>L1 (lasso)</strong> measures size as the sum of absolute weights (ignore the
            minus signs).
          </li>
        </ul>
      </LessonSection>

      <LessonSection id="turn-up-the-penalty" title="Turn up the penalty">
        <p>
          The curve below always has degree 12 and always trains on the same 15 days. Only λ
          changes. Watch three things at once: the curve, the 12 weights, and the two error lines.
        </p>

        <LambdaExplorer />

        <p>
          Small λ: the weights are huge and the curve overfits. Large λ: every weight is crushed
          towards zero and the curve flattens into the average: underfitting. In between, the
          penalty removes the wild swings but keeps the real rise and dip. The best λ here gives a
          test error close to the best degree from the overfitting lesson, without throwing away
          any bends.
        </p>
        <p>
          This is the <LessonLink slug="bias-variance" /> tradeoff again. A bigger λ adds a little
          bias (the curve cannot quite follow the truth) and removes a lot of variance (it can no
          longer chase luck).
        </p>

        <MathReveal
          steps={[
            {
              tex: '\\text{L2 (ridge):}\\quad \\min_{w}\\; \\frac{1}{n}\\sum_{i=1}^{n}(y_i - \\hat{y}_i)^2 + \\lambda \\sum_{j=1}^{12} w_j^2',
              explain: (
                <>
                  With <Tex>{'n'}</Tex> training days and weights <Tex>{'w_1, \\dots, w_{12}'}</Tex>, ridge adds the
                  sum of squared weights to the mean squared error.
                </>
              ),
            },
            {
              tex: '\\text{L1 (lasso):}\\quad \\min_{w}\\; \\frac{1}{2n}\\sum_{i=1}^{n}(y_i - \\hat{y}_i)^2 + \\lambda \\sum_{j=1}^{12} |w_j|',
              explain: 'Lasso adds the sum of absolute weights instead.',
            },
            {
              tex: 'w = (X^\\top X + n\\lambda I)^{-1} X^\\top y',
              explain: (
                <>
                  Ridge has this exact answer. The extra <Tex>{'n\\lambda I'}</Tex> also makes the system easy to
                  solve when the features are nearly copies of each other, as powers of temperature are.
                </>
              ),
            },
          ]}
        >
          <p>
            Both penalties add a weight-size term to the mean squared error. The intercept is left out of the
            penalty, and features are standardized first so the penalty treats every weight the same.
          </p>
          <p>
            Lasso has no closed form; we solve it with coordinate descent, which nudges one weight at a time. The
            two λ scales follow the usual library conventions, so the same λ is not exactly the same strength for
            both.
          </p>
          <p>
            Before fitting, every feature <Tex>{'x, x^2, \\dots, x^{12}'}</Tex> is{' '}
            <LessonLink slug="feature-scaling">standardized</LessonLink> to mean 0 and standard deviation 1 on the
            training days. Without that, the penalty would hit features with small numbers harder than features
            with big numbers.
          </p>
        </MathReveal>

        <QuickCheck
          question="You set λ very large. The curve becomes a flat line at about 160 cups. Why?"
          options={[
            {
              label: 'The penalty is so costly that every weight goes to 0, leaving only the unpenalized intercept: the average sales.',
              correct: true,
              feedback: 'With every weight at zero, the model predicts the same number every day. The best single number is the average of the training days.',
            },
            {
              label: 'The model is overfitting.',
              feedback: 'A flat line ignores the temperature completely. That is underfitting: both errors are high.',
            },
            {
              label: 'λ broke the training algorithm.',
              feedback: 'Training works fine. It found exactly what you asked for: the smallest possible weights.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="l1-vs-l2" title="L1 vs. L2">
        <p>
          In the widget above, L1 set some weights to <em>exactly</em> zero, while L2 only made
          them small. Why? A picture with just two weights explains it.
        </p>
        <p>
          Think of the penalty as a budget: the weights must stay inside a shape. For L2 the shape
          is a circle. For L1 it is a diamond, with sharp corners on the axes. The best weights
          without a budget sit at the ×. The rings around it are weights with equal training
          error. With a budget, the model picks the first point where a ring touches the shape.
        </p>

        <ConstraintShapesExplorer />

        <p>
          A ring usually touches a diamond first at a corner, and at a corner one weight is zero.
          A circle has no corners, so the touching point almost never lies on an axis. That is why
          L1 performs{' '}
          <KeyTerm id="feature-selection">
            feature selection
          </KeyTerm>
          : it switches whole features off. L2 keeps every feature and shrinks them all.
        </p>
        <QuickCheck
          question="You have 500 features and suspect only about 20 matter. Which penalty fits that belief best?"
          options={[
            {
              label: 'L1, because it can set the weights of unhelpful features to exactly zero.',
              correct: true,
              feedback: 'L1’s corners push many weights to exactly zero, leaving a short list of features you can read.',
            },
            {
              label: 'L2, because it shrinks all weights.',
              feedback: 'L2 keeps all 500 features with small weights. It often predicts well, but it does not pick out the 20.',
            },
            {
              label: 'Neither; penalties cannot remove features.',
              feedback: 'L1 does remove features: in the widget it switched off several powers of temperature.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="in-practice" title="In practice">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Choose λ with validation data, never the test set.</strong> Try a range of λ
            values (each 10× the last) and keep the one with the lowest validation error.{' '}
            <LessonLink slug="cross-validation" /> makes this fair even with little data.
          </li>
          <li>
            <strong>Scale your features first.</strong> The penalty compares weights with each
            other, so features must be on similar scales. See <LessonLink slug="feature-scaling" />.
          </li>
          <li>
            <strong>Do not penalize the intercept.</strong> It only sets the average level, not the
            wiggles.
          </li>
          <li>
            <strong>Mixing both is common.</strong> Elastic net adds a bit of L1 and a bit of L2.
            Neural networks use L2 under the name “weight decay”.
          </li>
        </ul>
      </LessonSection>
    </LessonLayout>
  )
}
