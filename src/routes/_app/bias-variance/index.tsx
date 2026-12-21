import { createFileRoute } from '@tanstack/react-router'

import { KeyTerm, LessonLink, LessonPage, MathReveal, QuickCheck, Recap } from '../train-test-split/-track-kit'

import DartboardDiagram from './-components/dartboard-diagram'
import ManySummersExplorer from './-components/many-summers-explorer'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'the-question', title: 'The real question' },
  { id: 'darts', title: 'Two kinds of miss' },
  { id: 'many-summers', title: 'Many summers' },
  { id: 'tradeoff', title: 'The tradeoff' },
  { id: 'moving-the-spot', title: 'Moving the sweet spot' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/bias-variance/')({
  head: () => ({ meta: [{ title: 'The bias–variance tradeoff — ML Explainer' }] }),
  component: BiasVariancePage,
})

function BiasVariancePage() {
  return (
    <LessonPage
      slug="bias-variance"
      subtitle="Split a model’s error into its three sources and see why simple and complex models fail in different ways."
      sections={SECTIONS}
    >
      <ExplainerSection id="the-question" title="The real question">
        <p>
          In <LessonLink slug="overfitting" /> the test error made a U shape: too stiff was bad, too
          wiggly was bad, and the best curve sat in between. Was that luck, or does it always
          happen?
        </p>
        <p>
          It always happens, and this lesson shows why. The trick is a thought experiment. Your
          ice-cream stand has had one summer with 15 days of notes. But that notebook is partly
          luck. Another summer would have given different days and different sales. So imagine{' '}
          <strong>many summers</strong>, train the same kind of model on each, and look at all the
          models together.
        </p>
      </ExplainerSection>

      <ExplainerSection id="darts" title="Two kinds of miss">
        <ExplainerCallout variant="analogy" title="Throwing darts">
          <p>
            Think of each trained model as one dart throw. The bullseye is the true pattern. A
            player can miss in two different ways: they can aim at the wrong spot, or their hand
            can shake. These are different problems with different fixes.
          </p>
        </ExplainerCallout>
        <DartboardDiagram />
        <p>
          <KeyTerm definition="How far the average prediction (over many possible training sets) is from the truth. High bias means the model is systematically wrong.">
            Bias
          </KeyTerm>{' '}
          is aiming at the wrong spot: even the average of all the throws misses the bullseye.{' '}
          <KeyTerm definition="How much the predictions change when the model is trained on a different sample of data. High variance means the model depends a lot on luck.">
            Variance
          </KeyTerm>{' '}
          is the shaky hand: throws land far from each other, so any single throw can be far off
          even if they center on the target.
        </p>
      </ExplainerSection>

      <ExplainerSection id="many-summers" title="Many summers">
        <p>
          Now the real thing. Each “summer” below is a fresh, random 15-day notebook from the same
          beach. Pick a degree, then add summers. Every summer gets its own faint curve. The bold
          curve is their average.
        </p>

        <ManySummersExplorer />

        <p>
          A stiff curve (degree 0 or 1) gives almost the same answer every summer: low variance.
          But all those answers miss the rise and dip: high bias. A very wiggly curve (degree 8 or
          more) has an average close to the truth: low bias. But each single summer’s curve swings
          wildly: high variance. You only ever get <em>one</em> summer, so a shaky model is a real
          problem even if it is right on average.
        </p>

        <QuickCheck
          question="You train a model on 50 different samples of data. The 50 models give almost identical predictions, and all of them miss the truth by about the same amount. What do they have?"
          options={[
            {
              label: 'High variance, low bias.',
              why: 'High variance would mean the 50 models disagree with each other. Here they agree almost exactly.',
            },
            {
              label: 'High bias, low variance.',
              correct: true,
              why: 'They agree (low variance) but are wrong in the same way (high bias). This is underfitting.',
            },
            {
              label: 'Low bias, low variance.',
              why: 'Low bias would mean their average is close to the truth. Here every model, and so their average, misses.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="tradeoff" title="The tradeoff">
        <p>
          Look at the lower chart in the widget. The expected error on a new day splits exactly
          into three parts:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Bias²</strong> falls as the curve gets more flexible.
          </li>
          <li>
            <strong>Variance</strong> rises as the curve gets more flexible.
          </li>
          <li>
            <KeyTerm definition="The part of the error that comes from luck in the data itself. No model can remove it.">
              Irreducible noise
            </KeyTerm>{' '}
            stays flat. It is the day-to-day luck, and no model can predict it.
          </li>
        </ul>
        <p>
          One part falls while another rises, so their sum must have a lowest point. That is the
          sweet spot, here at degree 3. This is the{' '}
          <KeyTerm definition="Making a model more flexible lowers bias but raises variance. The best model balances the two.">
            bias–variance tradeoff
          </KeyTerm>
          .
        </p>

        <MathReveal summary="Average over many training sets: expected squared error on a new point = bias² + variance + noise. Squared units are used because squares add up; plain cups do not.">
          <p>
            Let <MathFormula>{'f(x)'}</MathFormula> be the true pattern and{' '}
            <MathFormula>{'y = f(x) + \\varepsilon'}</MathFormula> a real day, where the luck{' '}
            <MathFormula>{'\\varepsilon'}</MathFormula> has mean 0 and variance{' '}
            <MathFormula>{'\\sigma^2'}</MathFormula>. Let <MathFormula>{'\\hat{f}(x)'}</MathFormula>{' '}
            be a model trained on a random notebook. Averaging over notebooks and days:
          </p>
          <MathFormula block>
            {'\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\underbrace{\\big(\\mathbb{E}[\\hat{f}(x)] - f(x)\\big)^2}_{\\text{bias}^2} + \\underbrace{\\mathbb{E}\\big[(\\hat{f}(x) - \\mathbb{E}[\\hat{f}(x)])^2\\big]}_{\\text{variance}} + \\underbrace{\\sigma^2}_{\\text{noise}}'}
          </MathFormula>
          <p>
            In the widget, <MathFormula>{'\\sigma = 30'}</MathFormula> cups, so the noise floor is
            900 squared cups. The chart averages bias² and variance over temperatures from 10 to
            38 °C, using 200 simulated summers per degree. At degree 3 the total is about 1,210
            squared cups, which is a typical miss of about √1210 ≈ 35 cups.
          </p>
        </MathReveal>
      </ExplainerSection>

      <ExplainerSection id="moving-the-spot" title="Moving the sweet spot">
        <p>You cannot escape the tradeoff, but you can make it kinder:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>More data lowers variance.</strong> With 120 days per summer instead of 15,
            each curve has less room to chase luck. You saw this in{' '}
            <LessonLink slug="overfitting" />. The sweet spot moves to more flexible models.
          </li>
          <li>
            <strong>Regularization trades a little bias for a lot less variance.</strong> It keeps
            the flexible curve but holds its knobs back. That is the next lesson,{' '}
            <LessonLink slug="regularization" />.
          </li>
          <li>
            <strong>Averaging many models lowers variance.</strong> Random forests do exactly this
            with decision trees (<LessonLink slug="random-forests" />).
          </li>
          <li>
            <strong>Noise never goes away.</strong> If a 35-cup typical miss is too much, a better
            model will not save you. You need better information, such as a feature for
            weekends or school holidays.
          </li>
        </ul>
        <ExplainerCallout variant="note" title="Honest caveat">
          <p>
            We can measure bias and variance here because we made the data and know the true
            pattern. With real data you never see the truth or other summers. You see the
            symptoms instead: a big gap between training and validation error suggests high
            variance; both errors high suggests high bias.
          </p>
        </ExplainerCallout>
        <QuickCheck
          question="Your model’s training error is low, but its validation error is much higher. Which change is most likely to help?"
          options={[
            {
              label: 'Make the model more flexible.',
              why: 'A big train–validation gap is a sign of high variance. More flexibility raises variance further.',
            },
            {
              label: 'Collect more training data, or regularize.',
              correct: true,
              why: 'Both lower variance: more data gives the model less room to chase luck, and regularization holds its knobs back.',
            },
            {
              label: 'Nothing; low training error means the model is good.',
              why: 'Training error rewards memorizing. The validation error is the honest estimate, and it is high.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Explain bias (aiming wrong) and variance (shaky hand) with the many-datasets thought experiment.',
            'Split expected error into bias², variance and irreducible noise.',
            'Explain why the sum has a sweet spot as flexibility grows.',
            'Name what lowers variance (more data, regularization, averaging) and what noise means.',
          ]}
          nextSlug="regularization"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
