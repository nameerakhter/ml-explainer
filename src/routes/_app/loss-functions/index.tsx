import { createFileRoute } from '@tanstack/react-router'

import { KeyTerm } from '../-start-here-kit/key-term'
import { LessonPage } from '../-start-here-kit/lesson-page'
import { MathReveal } from '../-start-here-kit/math-reveal'
import { LessonLink } from '../-start-here-kit/prose'
import { QuickCheck } from '../-start-here-kit/quick-check'
import { Recap } from '../-start-here-kit/recap'

import LossExplorer from './-components/loss-explorer'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'A question to start' },
  { id: 'one-miss', title: 'One day, one miss' },
  { id: 'one-number', title: 'Many misses, one number' },
  { id: 'play', title: 'Measure the misses' },
  { id: 'squared', title: 'Why square the misses?' },
  { id: 'landscape', title: 'Loss depends on the knobs' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/loss-functions/')({
  head: () => ({ meta: [{ title: 'Measuring mistakes: loss — ML Explainer' }] }),
  component: LossFunctionsPage,
})

function LossFunctionsPage() {
  return (
    <LessonPage slug="loss-functions" sections={SECTIONS}>
      <ExplainerSection id="question" title="A question to start">
        <p>
          How would you grade a weather forecaster? One wrong forecast proves nothing. You would compare their
          forecasts with what really happened over many days, and boil it down to one score. Lower score, better
          forecaster.
        </p>
        <p>
          A model needs exactly that. In the <LessonLink to="models-as-functions">last lesson</LessonLink> you
          judged the line by eye. A computer has no eyes. It needs <strong>one number that says how wrong the model
          is</strong>. That number is called the loss.
        </p>
      </ExplainerSection>

      <ExplainerSection id="one-miss" title="One day, one miss">
        <p>
          Start with a single day. Your model says that on Wednesday the 26th (25 °C) you will sell 112 cones. You
          really sold 101. The model missed by 11 cones: you carried 11 cones too many.
        </p>
        <p>
          That gap is called the{' '}
          <KeyTerm definition="The prediction minus the real value, for one example. Positive means the model guessed too high; negative means too low.">
            error
          </KeyTerm>{' '}
          (some books say residual). We write it as prediction minus real value: 112 − 101 = +11. A positive error means
          the model guessed too high. A negative error means it guessed too low.
        </p>
      </ExplainerSection>

      <ExplainerSection id="one-number" title="Many misses, one number">
        <p>
          You have 12 days, so 12 errors. How do you turn them into one score? The obvious idea — average them — has a
          trap. Say the model is 30 cones too high on one day and 30 too low on another. The average error is 0, as if
          the model were perfect. Plus and minus cancel out.
        </p>
        <p>The fix is to make every miss count as a positive amount. Two common ways:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Mean absolute error (MAE):</strong> drop the sign, then average. Misses of +30 and −30 both count
            as 30. MAE is “on average, how many cones off?”.
          </li>
          <li>
            <strong>Mean squared error (MSE):</strong> square each miss, then average. A miss of 30 counts as 900. A
            miss of 3 counts as 9.
          </li>
        </ul>
        <p>
          A recipe like this — a way to turn all the errors into one score — is called a{' '}
          <KeyTerm definition="A formula that turns a model's errors on the examples into one number. Lower is better. Training tries to make it as small as possible.">
            loss function
          </KeyTerm>
          . Its result is the{' '}
          <KeyTerm definition="The score a loss function gives a model. Lower means the model's predictions are closer to the real answers.">
            loss
          </KeyTerm>
          . Lower loss, better model. A loss of 0 would mean every prediction is exactly right.
        </p>
      </ExplainerSection>

      <ExplainerSection id="play" title="Measure the misses">
        <p>
          Each pink vertical line below is one day’s miss. In MSE mode, each miss also gets a square: its area grows with the
          square of the miss, so you can <em>see</em> what MSE adds up. Move the knobs to shrink the squares. Then drag
          a day far away and watch what one big miss does.
        </p>

        <LossExplorer />

        <ExplainerCallout variant="note" title="About the squares">
          <p>
            The squares are drawn in screen space, so each square’s side is the same length as its red miss line. That
            makes area track “miss × miss”. It is a picture of the idea, not a second chart with its own scale.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="squared" title="Why square the misses?">
        <p>
          Squaring has a strong effect: one miss of 40 cones costs 1,600, while four misses of 10 cost only 400 in
          total. MSE hates big misses. That is often what you want. For the cart, being 40 cones short once might mean
          an angry queue; being 10 short four times is a small nuisance.
        </p>
        <p>
          But it also means one strange day — a festival, a broken freezer, a typo in your notebook — can pull the
          whole line toward it. MAE is calmer about such days. Neither is “right”; they answer different questions.
        </p>
        <p>
          MSE has one more advantage that matters for the next two lessons: its curve is smooth, with no sharp corners.
          That makes it easy to ask “which way is downhill?”, as you will see.
        </p>
        <QuickCheck
          question="Model A misses by 2, 2, 2 and 2 cones on four days. Model B misses by 0, 0, 0 and 8. Which is true?"
          options={[
            {
              label: 'They have the same MAE, but B has a bigger MSE.',
              correct: true,
              feedback: 'MAE: both average 2. MSE: A is (4+4+4+4)/4 = 4, B is (0+0+0+64)/4 = 16. Squaring punishes B’s one big miss.',
            },
            {
              label: 'They have the same MSE.',
              feedback: 'Square first: A gives 4 on each day (MSE 4), B gives 64 on one day (MSE 16).',
            },
            {
              label: 'A is worse on both scores.',
              feedback: 'Their MAE is equal (2). On MSE, B is worse because of its single miss of 8.',
            },
          ]}
        />
        <MathReveal>
          <p>
            With <MathFormula>{'n'}</MathFormula> examples, real values <MathFormula>{'y_i'}</MathFormula> and
            predictions <MathFormula>{'\\hat{y}_i'}</MathFormula>:
          </p>
          <MathFormula block>{'\\text{MAE} = \\frac{1}{n}\\sum_{i=1}^{n} \\lvert \\hat{y}_i - y_i \\rvert \\qquad \\text{MSE} = \\frac{1}{n}\\sum_{i=1}^{n} (\\hat{y}_i - y_i)^2'}</MathFormula>
          <p>
            For our line, <MathFormula>{'\\hat{y}_i = b + w\\,(t_i - 20)'}</MathFormula>, so the MSE depends on the two
            knobs:
          </p>
          <MathFormula block>{'L(w, b) = \\frac{1}{12}\\sum_{i=1}^{12} \\big(b + w\\,(t_i - 20) - y_i\\big)^2'}</MathFormula>
          <p>
            MSE is in “cones squared”, which is hard to picture. Taking its square root gives the{' '}
            <strong>RMSE</strong>, back in cones. The best line for our 12 days has an MSE of about 59, so an RMSE of
            about 7.7 cones.
          </p>
        </MathReveal>
      </ExplainerSection>

      <ExplainerSection id="landscape" title="Loss depends on the knobs">
        <p>
          Look at the small chart under the widget again. For every value of <span className="font-mono">w</span>,
          there is a loss. Together they make a curve shaped like a valley. Your model is the dot on that curve.
        </p>
        <p>
          This changes the question. “Find a good model” becomes <strong>“find the lowest point of the loss
          curve”</strong>. With two knobs, the curve becomes a surface, like a bowl. With a million knobs, a landscape
          we cannot draw — but the goal is the same: go downhill.
        </p>
        <QuickCheck
          question="During training, what is the computer trying to do with the loss?"
          options={[
            {
              label: 'Make it as small as possible by changing the knobs.',
              correct: true,
              feedback: 'Yes. Training changes the parameters to bring the loss down.',
            },
            {
              label: 'Make it as small as possible by changing the data.',
              feedback: 'The data is the truth the model must match. Changing it would be cheating; only the knobs move.',
            },
            {
              label: 'Make it exactly zero.',
              feedback: 'Real data is noisy, so zero is rarely possible. Our best line still misses by about 7.7 cones on a typical day.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Compute an error: prediction minus real value.',
            'Explain why raw errors cannot be averaged, and how MAE and MSE fix that.',
            'Say why MSE punishes one big miss more than several small ones.',
            'See training as “find the knob values with the lowest loss”.',
          ]}
          next="slopes-and-derivatives"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
