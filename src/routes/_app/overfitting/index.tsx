import { createFileRoute } from '@tanstack/react-router'

import DegreeExplorer from './-components/degree-explorer'
import FitZonesDiagram from './-components/fit-zones-diagram'
import MoreDaysExplorer from './-components/more-days-explorer'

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

export const Route = createFileRoute('/_app/overfitting/')({
  head: () => ({ meta: [{ title: 'Overfitting & underfitting — ML Explainer' }] }),
  component: OverfittingPage,
})

function OverfittingPage() {
  return (
    <LessonLayout
      slug="overfitting"
      intro="See a model learn the noise instead of the pattern, and learn how to stop it."
      recap={[
        'tell underfitting (too simple) from overfitting (learns the noise)',
        'read training and test error curves, and find the sweet spot',
        'explain why training error keeps falling while test error rises',
        'name the cures: more data, a simpler model, regularization, honest validation',
      ]}
    >
      <LessonSection id="the-question" title="The real question">
        <p>
          Your ice-cream stand is back. This time you have only <strong>15 days</strong> of notes:
          the noon temperature and the cups you sold. In the{' '}
          <LessonLink slug="train-test-split" /> lesson you learned to grade a model on days it has
          not seen. Now we ask a sharper question: if a model gets <em>better</em> at its homework,
          does it always get better at the exam?
        </p>
        <Analogy title="The lucky socks">
          <p>
            Your friend wore red socks on the three days their team won. Now they believe red socks
            win games. They found a pattern that fits every game they remember, but the pattern is
            luck. It will not help predict the next game.
          </p>
          <p>
            A model can do the same thing. Sales on any one day include luck: a cloud, a school
            trip, a festival nearby. A model that explains <em>every</em> bump in 15 days has
            learned the luck, not the weather.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="two-mistakes" title="Two ways to be wrong">
        <p>Every dataset is a mix of two things:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>The pattern</strong>: what repeats. Hotter days sell more, until it gets so hot
            that people stay home.
          </li>
          <li>
            <KeyTerm id="noise">
              Noise
            </KeyTerm>
            : what does not repeat. The day-to-day luck.
          </li>
        </ul>
        <p>A model can get this mix wrong in two opposite ways.</p>
        <FitZonesDiagram />
        <p>
          <KeyTerm id="underfitting">
            Underfitting
          </KeyTerm>{' '}
          means the model is too simple to follow the pattern.{' '}
          <KeyTerm id="overfitting">
            Overfitting
          </KeyTerm>{' '}
          means the model is so flexible that it also follows the noise. Both give bad predictions
          for tomorrow, for different reasons.
        </p>
      </LessonSection>

      <LessonSection id="bend-the-curve" title="Bend the curve">
        <p>
          To control how flexible the model is, we use a{' '}
          <KeyTerm id="polynomial">
            polynomial
          </KeyTerm>{' '}
          curve. Its{' '}
          <KeyTerm id="degree">
            degree
          </KeyTerm>{' '}
          sets how many times it may bend. Degree 0 is a flat line. Degree 1 is a straight sloped
          line, as in <LessonLink slug="linear-regression" />. Degree 3 can rise and then fall.
          Degree 12 can turn up to 11 times. (A degree-d curve has at most d − 1 turns.) The{' '}
          <LessonLink slug="polynomial-regression" /> lesson shows how these curves are built.
        </p>
        <p>
          Below, the curve always learns from the same 15 training days. The lower chart grades
          every degree twice: on the training days, and on 200 future days it never saw.
        </p>

        <DegreeExplorer />

        <MathReveal
          steps={[
            {
              tex: '\\hat{y} = w_0 + w_1 x + w_2 x^2 + \\cdots + w_d x^d',
              explain: (
                <>
                  A polynomial of degree <Tex>{'d'}</Tex> predicts sales from temperature <Tex>{'x'}</Tex>. It has{' '}
                  <Tex>{'d + 1'}</Tex> knobs <Tex>{'w_0, \\dots, w_d'}</Tex>.
                </>
              ),
            },
            {
              tex: '\\min_{w}\\; \\frac{1}{n}\\sum_{i=1}^{n} \\big(y_i - \\hat{y}_i\\big)^2',
              explain: (
                <>
                  Training picks the knobs that make the mean squared miss on the <Tex>{'n'}</Tex> training days as
                  small as possible.
                </>
              ),
            },
          ]}
        >
          <p>
            A degree-<Tex>{'(d+1)'}</Tex> curve can copy any degree-<Tex>{'d'}</Tex> curve by setting its extra knob
            to zero. So its training error can never be higher. That is why the training line only goes down. With
            15 days and degree 14, there are 15 knobs for 15 points, and the curve can pass through every one of
            them. (We scale temperature to the range −1 to 1 first, which keeps the arithmetic stable.)
          </p>
        </MathReveal>

        <QuickCheck
          question="You hold out a validation set. Degree 12 misses the training days by 9 cups and the validation days by about 900. Degree 3 misses them by 27 and 32. Which should you use for tomorrow’s order?"
          options={[
            {
              label: 'Degree 12, because its training error is lower.',
              feedback: 'Training error rewards memorizing. On days it did not train on, degree 12 misses by hundreds of cups.',
            },
            {
              label: 'Degree 3, because its validation error is lower.',
              correct: true,
              feedback: 'The validation days were not used for training, so they show how each degree handles new days. Keep the test set for the final grade.',
            },
            {
              label: 'They are equally good; pick either.',
              feedback: 'Their validation errors differ hugely: about 32 cups for degree 3 and about 900 for degree 12.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="the-u-shape" title="Reading the two curves">
        <p>Look at the lower chart again. It tells the whole story of this lesson:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Training error always falls</strong> as the degree grows. More knobs can always
            fit the homework at least as well.
          </li>
          <li>
            <strong>Test error falls, then rises.</strong> At first, extra bends capture the real
            rise and dip. After the best point, extra bends only chase noise.
          </li>
          <li>
            <strong>The gap between them is the warning light.</strong> A small gap with both errors
            high means underfitting. A large gap means overfitting.
          </li>
        </ul>
        <p>
          The best degree sits at the bottom of the test curve. Why there is always such a sweet
          spot is the topic of the next lesson, <LessonLink slug="bias-variance" />.
        </p>
        <Note title="Honest caveat">
          <p>
            We could grade on 200 future days because the data here is synthetic. In real life you
            do not have the future. You use a validation set or{' '}
            <LessonLink slug="cross-validation" /> to find the bottom of the curve, and keep the
            test set for the final grade.
          </p>
        </Note>
      </LessonSection>

      <LessonSection id="cures" title="How to fight overfitting">
        <p>
          The first cure is the simplest: <strong>get more data</strong>. Noise is random, so with
          more days the bumps start to cancel out. A flexible curve can no longer bend to reach
          each one without missing many others.
        </p>

        <MoreDaysExplorer />

        <p>More data is not always possible. The other tools:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Use a simpler model.</strong> Pick a lower degree (or fewer features), chosen
            with a validation set.
          </li>
          <li>
            <strong>Keep the knobs small on purpose.</strong> Keep a flexible model, but add a
            penalty for wild knob values. This is <LessonLink slug="regularization" />.
          </li>
          <li>
            <strong>Measure honestly.</strong> Always compare models on data they did not train on.
          </li>
        </ul>

        <QuickCheck
          question="Your model misses the training days by 40 cups and the test days by 42 cups. The best possible is about 30. What is the most likely problem?"
          options={[
            {
              label: 'Overfitting. Add more data.',
              feedback: 'Overfitting shows as a big gap: low training error, high test error. Here the two errors are almost equal.',
            },
            {
              label: 'Underfitting. Try a more flexible model.',
              correct: true,
              feedback: 'Both errors are high and close together. The model cannot follow the pattern even on its homework, so it needs more flexibility.',
            },
            {
              label: 'Nothing is wrong; the errors match.',
              feedback: 'Matching errors only mean no overfitting. Both are well above the best possible 30 cups, so the model misses real pattern.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
