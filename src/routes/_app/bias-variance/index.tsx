import { createFileRoute } from '@tanstack/react-router'

import DartboardDiagram from './-components/dartboard-diagram'
import ManySummersExplorer from './-components/many-summers-explorer'

import {
  Analogy,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  Note,
  QuickCheck,
  Tex,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/bias-variance/')({
  head: () => ({ meta: [{ title: 'The bias–variance tradeoff — ML Explainer' }] }),
  component: BiasVariancePage,
})

function BiasVariancePage() {
  return (
    <LessonLayout
      slug="bias-variance"
      intro="Split a model’s error into its three sources and see why simple and complex models fail in different ways."
      recap={[
        'explain bias (aiming wrong) and variance (shaky hand) with the many-datasets thought experiment',
        'split expected error into bias², variance and irreducible noise',
        'explain why the sum has a sweet spot as flexibility grows',
        'name what lowers variance (more data, regularization, averaging) and what noise means',
      ]}
    >
      <LessonSection id="the-question" title="The real question">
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
      </LessonSection>

      <LessonSection id="darts" title="Two kinds of miss">
        <Analogy title="Throwing darts">
          <p>
            Think of each trained model as one dart throw. The bullseye is the true pattern. A
            player can miss in two different ways: they can aim at the wrong spot, or their hand
            can shake. These are different problems with different fixes.
          </p>
        </Analogy>
        <DartboardDiagram />
        <p>
          <KeyTerm id="model-bias">
            Bias
          </KeyTerm>{' '}
          is aiming at the wrong spot: even the average of all the throws misses the bullseye.{' '}
          <KeyTerm id="model-variance">
            Variance
          </KeyTerm>{' '}
          is the shaky hand: throws land far from each other, so any single throw can be far off
          even if they center on the target.
        </p>
      </LessonSection>

      <LessonSection id="many-summers" title="Many summers">
        <p>
          Now the real thing. Each “summer” below is a fresh 15-day notebook from the same beach.
          Days are spread evenly across the temperature range, with new luck each time. Pick a degree, then add summers. Every summer gets its own faint curve. The bold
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
              feedback: 'High variance would mean the 50 models disagree with each other. Here they agree almost exactly.',
            },
            {
              label: 'High bias, low variance.',
              correct: true,
              feedback: 'They agree (low variance) but are wrong in the same way (high bias). This is underfitting.',
            },
            {
              label: 'Low bias, low variance.',
              feedback: 'Low bias would mean their average is close to the truth. Here every model, and so their average, misses.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="tradeoff" title="The tradeoff">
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
            <KeyTerm id="irreducible-noise">
              Irreducible noise
            </KeyTerm>{' '}
            stays flat. It is the day-to-day luck, and no model can predict it.
          </li>
        </ul>
        <p>
          One part falls while another rises, so their sum must have a lowest point. That is the
          sweet spot, here at degree 3. This is the{' '}
          <KeyTerm id="bias-variance-tradeoff">
            bias–variance tradeoff
          </KeyTerm>
          .
        </p>

        <MathReveal
          steps={[
            {
              tex: 'y = f(x) + \\varepsilon',
              explain: (
                <>
                  A real day is the true pattern <Tex>{'f(x)'}</Tex> plus luck <Tex>{'\\varepsilon'}</Tex>. The luck
                  has mean 0 and variance <Tex>{'\\sigma^2'}</Tex>.
                </>
              ),
            },
            {
              tex: '\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\underbrace{\\big(\\mathbb{E}[\\hat{f}(x)] - f(x)\\big)^2}_{\\text{bias}^2} + \\underbrace{\\mathbb{E}\\big[(\\hat{f}(x) - \\mathbb{E}[\\hat{f}(x)])^2\\big]}_{\\text{variance}} + \\underbrace{\\sigma^2}_{\\text{noise}}',
              explain: (
                <>
                  Let <Tex>{'\\hat{f}(x)'}</Tex> be a model trained on a fresh notebook. Averaging over notebooks
                  and days, the expected squared error splits into three parts.
                </>
              ),
            },
          ]}
        >
          <p>
            Average over many training sets: the expected squared error on a new point is bias² + variance +
            noise. We use squared units because squares add up; plain cups do not.
          </p>
          <p>
            In the widget, <Tex>{'\\sigma = 30'}</Tex> cups, so the noise floor is 900 squared cups. The chart
            averages bias² and variance over temperatures from 10 to 38 °C, using 200 simulated summers per
            degree. At degree 3 the total is about 1,210 squared cups, which is a typical miss of about
            √1210 ≈ 35 cups.
          </p>
        </MathReveal>
      </LessonSection>

      <LessonSection id="moving-the-spot" title="Moving the sweet spot">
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
        <Note title="Honest caveat">
          <p>
            We can measure bias and variance here because we made the data and know the true
            pattern. With real data you never see the truth or other summers. You see the
            symptoms instead: a big gap between training and validation error suggests high
            variance; both errors high suggests high bias.
          </p>
        </Note>
        <QuickCheck
          question="Your model’s training error is low, but its validation error is much higher. Which change is most likely to help?"
          options={[
            {
              label: 'Make the model more flexible.',
              feedback: 'A big train–validation gap is a sign of high variance. More flexibility raises variance further.',
            },
            {
              label: 'Collect more training data, or regularize.',
              correct: true,
              feedback: 'Both lower variance: more data gives the model less room to chase luck, and regularization holds its knobs back.',
            },
            {
              label: 'Nothing; low training error means the model is good.',
              feedback: 'Training error rewards memorizing. The validation error is the honest estimate, and it is high.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
