import { createFileRoute } from '@tanstack/react-router'

import HomeworkVsExam from './-components/homework-vs-exam'
import PeekingExplorer from './-components/peeking-explorer'
import TestSizeExplorer from './-components/test-size-explorer'
import ThreeWaySplitDiagram from './-components/three-way-split-diagram'
import { KeyTerm, LessonLink, LessonPage, MathReveal, QuickCheck, Recap } from './-track-kit'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'the-question', title: 'The real question' },
  { id: 'homework-vs-exam', title: 'Homework vs. exam' },
  { id: 'how-big', title: 'How big a test set?' },
  { id: 'validation', title: 'The validation set' },
  { id: 'rules', title: 'Rules that keep grades honest' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/train-test-split/')({
  head: () => ({ meta: [{ title: 'Train, validation & test sets — ML Explainer' }] }),
  component: TrainTestSplitPage,
})

function TrainTestSplitPage() {
  return (
    <LessonPage
      slug="train-test-split"
      subtitle="Learn to grade a model fairly, using an ice-cream stand’s sales notebook."
      sections={SECTIONS}
    >
      <ExplainerSection id="the-question" title="The real question">
        <p>
          You run an ice-cream stand on the beach. For 40 days you wrote down two numbers: the
          temperature at noon and how many cups you sold. Now you want a model that reads tomorrow’s
          weather forecast and tells you how much ice cream to bring.
        </p>
        <p>
          You train a model on your notebook, the way you did in{' '}
          <LessonLink slug="linear-regression" />. But a model is only useful if it works on{' '}
          <em>tomorrow</em>, a day it has never seen. So how can you check that today, before you
          trust it with real money?
        </p>
        <ExplainerCallout variant="analogy" title="The student who memorized the answers">
          <p>
            A teacher hands out a practice sheet with the answers. One student understands the
            ideas. Another student memorizes every answer. If the teacher grades them with the{' '}
            <em>same</em> sheet, both get 100%. The grade tells the teacher nothing. To see who
            really learned, the teacher must use <strong>new questions</strong> that nobody has seen.
          </p>
        </ExplainerCallout>
        <p>
          Machine learning uses the same trick. Before training, you hide some of your data. The
          model learns from the rest. Then you grade it on the hidden part. This lesson uses one
          running example from start to end: the 40-day ice-cream notebook.
        </p>
      </ExplainerSection>

      <ExplainerSection id="homework-vs-exam" title="Homework vs. exam">
        <p>
          We split the notebook at random, but fairly: cold, mild and hot days each end up in both
          parts. 30 days become the{' '}
          <KeyTerm definition="The examples a model learns from. The model may look at them as often as it likes.">
            training set
          </KeyTerm>{' '}
          (the homework). 10 days become the{' '}
          <KeyTerm definition="Examples hidden from the model during training, used only to grade it at the end.">
            test set
          </KeyTerm>{' '}
          (the exam). The model never sees the test days while it learns.
        </p>
        <p>We compare two models:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Smooth curve.</strong> A gentle curve that follows the overall trend: more heat,
            more sales, with a dip on the very hottest days.
          </li>
          <li>
            <strong>Memorizer.</strong> It draws straight lines from one training day to the next.
            It hits every training day exactly, like the student who memorized the answers.
          </li>
        </ul>
        <p>
          To grade a model we use its{' '}
          <KeyTerm definition="Root mean squared error (RMSE): roughly how many cups a model is off by on a typical day.">
            typical miss
          </KeyTerm>
          : roughly how many cups its predictions are off by on a typical day. Lower is better.
        </p>

        <HomeworkVsExam />

        <p>
          The memorizer’s homework grade is a perfect 0 cups. Its exam grade is not. Sales on a
          given day are partly luck (a cloud, a school trip, a festival). The memorizer learned that
          luck by heart, and luck does not repeat. The{' '}
          <KeyTerm definition="Error measured on the training set. It shows how well the model fits what it has already seen.">
            training error
          </KeyTerm>{' '}
          only says how well a model fits what it already saw. The{' '}
          <KeyTerm definition="Error measured on the test set. It estimates how the model will do on new data.">
            test error
          </KeyTerm>{' '}
          estimates how it will do tomorrow.
        </p>

        <MathReveal summary="The typical miss is the square root of the average squared miss over the days you grade on.">
          <p>
            For <MathFormula>{'n'}</MathFormula> days with real sales{' '}
            <MathFormula>{'y_i'}</MathFormula> and predictions <MathFormula>{'\\hat{y}_i'}</MathFormula>:
          </p>
          <MathFormula block>{'\\text{RMSE} = \\sqrt{\\frac{1}{n}\\sum_{i=1}^{n} (y_i - \\hat{y}_i)^2}'}</MathFormula>
          <p>
            Training error uses the training days in this sum. Test error uses the test days. The
            formula is the same. Only the days change, and that is the whole point.
          </p>
        </MathReveal>

        <QuickCheck
          question="A model has a training error of 0 cups. What do you know about how it will do tomorrow?"
          options={[
            {
              label: 'It will be perfect tomorrow too.',
              why: 'A zero training error only shows the model fits the days it already saw. The memorizer scores 0 on homework and still misses the exam days.',
            },
            {
              label: 'Nothing yet. You must grade it on days it has not seen.',
              correct: true,
              why: 'Only data the model never saw during training can tell you how it handles new days.',
            },
            {
              label: 'It will be bad tomorrow, because 0 is always a bad sign.',
              why: 'A perfect fit is a warning sign, not proof. Some problems have no noise, and a perfect fit is correct there. Only the test set can tell.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="how-big" title="How big a test set?">
        <p>
          Every day you put in the test set is a day the model cannot learn from. So why not hide
          only 2 or 3 days? Try it. Each reshuffle below picks a new random split, trains the smooth
          curve and records its exam grade as one dot.
        </p>

        <TestSizeExplorer />

        <p>
          With 4 test days, the grade jumps around a lot. One hot, lucky day in the test set can
          change it by many cups. With 16 or 20 test days, the luck averages out and the grade is
          steadier. But then the model trains on fewer days.
        </p>
        <ExplainerCallout variant="tip" title="The test-size trade-off">
          <p>
            A bigger test set gives a more trustworthy grade. A bigger training set gives a better
            model. With a few thousand rows or more, people often hold out 10–30% for testing. With
            very little data, every split is noisy; the{' '}
            <LessonLink slug="cross-validation" /> lesson shows how to get a fair grade anyway.
          </p>
        </ExplainerCallout>

        <QuickCheck
          question="You have 40 days. Your friend holds out just 2 days as the test set, so the model can learn from 38. What is the problem?"
          options={[
            {
              label: 'The grade from 2 days depends mostly on which 2 days were picked.',
              correct: true,
              why: 'Two days can easily be two lucky (or unlucky) days. Reshuffle and the grade jumps, as the 4-day row in the chart shows.',
            },
            {
              label: 'The model will overfit because it has too much training data.',
              why: 'More training data makes overfitting less likely, not more. The problem is the tiny exam.',
            },
            {
              label: 'There is no problem: more training data always wins.',
              why: 'More training data does help the model, but a 2-day exam cannot tell you how good it is.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="validation" title="The validation set">
        <p>
          In real work you rarely train only one model. You try a line, a curve, a wiggly curve; you
          try different settings. Then you keep the one with the best grade. That sounds fair. It is
          not, if the grade comes from the test set.
        </p>
        <p>
          Each time you choose based on the test days, a little information about those days leaks
          into your decision. Try many models and one of them will fit the test days well partly by
          luck. You will pick that lucky one, and its test grade will look better than it really is.
        </p>

        <PeekingExplorer />

        <p>
          The fix is a third pile. The{' '}
          <KeyTerm definition="Examples held out from training and used to compare models or settings. The final grade still comes from a separate test set.">
            validation set
          </KeyTerm>{' '}
          is the practice exam. You compare models on it as often as you like. The test set stays
          locked away until you have made your final choice, and then you use it once.
        </p>

        <ThreeWaySplitDiagram />

        <QuickCheck
          question="You try 20 settings and pick the one with the best validation score. Its validation score is 25 cups. What should you report as its expected miss on new days?"
          options={[
            {
              label: '25 cups, the validation score.',
              why: 'You picked this setting because it scored well on the validation days, partly by luck. That makes 25 too rosy, as the peeking chart shows.',
            },
            {
              label: 'Its score on the untouched test set.',
              correct: true,
              why: 'The test set played no part in the choice, so its grade is an honest estimate for new days.',
            },
            {
              label: 'Its training score, because it uses the most data.',
              why: 'The training score measures fit on data the model learned from. It is the most optimistic number of all.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="rules" title="Rules that keep grades honest">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Split first, then do anything else.</strong> If you compute something from all
            40 days (an average, a scale for each feature) and then split, the test days have
            already shaped your model. This mistake is called{' '}
            <KeyTerm definition="When information from the test set (or the future) sneaks into training, so test scores look better than real-world results.">
              data leakage
            </KeyTerm>
            . The <LessonLink slug="feature-scaling" /> lesson comes back to this.
          </li>
          <li>
            <strong>Shuffle before you split</strong>, so each pile looks like the others. If the
            notebook is sorted by temperature and you take the last 10 rows as the test set, the
            model is graded only on hot days it never learned about. With small datasets, also{' '}
            <KeyTerm definition="Splitting so that each group (here: cold, mild and hot days) appears in the same share in every part.">
              stratify
            </KeyTerm>
            : make sure every range of days appears in both piles, as the widgets above do.
          </li>
          <li>
            <strong>Time is the exception.</strong> To predict the future, train on the past and test
            on later days. A random shuffle would let the model peek at next week. Our example
            treats the 40 days as interchangeable, which is a simplification.
          </li>
          <li>
            <strong>Use the test set once.</strong> If you go back and change the model after
            seeing the test grade, the test set has become a validation set. Then you need a fresh
            test set for an honest grade.
          </li>
        </ul>

        <QuickCheck
          question="Before splitting, you compute the average temperature of all 40 days and use it to adjust the inputs. Then you split and train. What went wrong?"
          options={[
            {
              label: 'Nothing, an average is harmless.',
              why: 'The average includes the test days, so the test days have already shaped the model’s inputs. Small, but it is leakage.',
            },
            {
              label: 'Data leakage: information from the test days reached training.',
              correct: true,
              why: 'Compute anything you learn from data (averages, scales, chosen features) on the training days only, after the split.',
            },
            {
              label: 'The test set is too small.',
              why: 'Size is not the issue here. The order is: the split must come first.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Explain why a model’s grade on its own training data can be misleading.',
            'Split data into training, validation and test sets, and say what each one is for.',
            'Describe the trade-off between a bigger test set and a bigger training set.',
            'Spot leakage: choosing or preparing a model with information from the test set.',
          ]}
          nextSlug="overfitting"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
