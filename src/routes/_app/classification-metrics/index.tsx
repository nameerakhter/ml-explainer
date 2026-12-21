import { createFileRoute } from '@tanstack/react-router'

import CostsFigure from './-components/costs-figure'
import RocExplorer from './-components/roc-explorer'
import ThresholdExplorer from './-components/threshold-explorer'

import {
  Analogy,
  KeyIdea,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  Note,
  QuickCheck,
  Tex,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/classification-metrics/')({
  head: () => ({ meta: [{ title: 'Classification metrics — ML Explainer' }] }),
  component: ClassificationMetricsPage,
})

function ClassificationMetricsPage() {
  return (
    <LessonLayout
      slug="classification-metrics"
      intro="Grade a yes/no model with more than one number, and choose a threshold on purpose."
      recap={[
        'fill in a confusion matrix and name its four boxes',
        'compute precision and recall, and say which mistake each one counts',
        'explain why accuracy can mislead when one class is rare',
        'read an ROC curve and say what its AUC means',
      ]}
    >
      <LessonSection id="the-question" title="The real question">
        <p>
          A spam filter reads 300 emails. 255 are fine and 45 are spam. The filter is “93% accurate”.
          Is that good?
        </p>
        <p>
          Here is a filter that flags <em>nothing</em>. It is right about all 255 fine emails, so it
          is 85% accurate, and it catches zero spam. Accuracy alone cannot tell a useful filter from
          a useless one when one kind of email is rare. We need to count the <em>kinds</em> of mistake
          separately.
        </p>
        <p>
          In <LessonLink slug="logistic-regression" /> a model gives each email a score between 0 and
          1. To get a yes or no, you pick a <KeyTerm id="threshold">threshold</KeyTerm>: flag
          everything at or above it. This lesson shows how that one choice changes every grade.
        </p>
        <Analogy title="The smoke alarm">
          <p>
            A smoke alarm with a hair-trigger goes off every time you make toast. It never misses a
            fire, but you stop trusting it. An alarm that needs thick smoke is quiet when you cook,
            and too late when a fire starts. The sensitivity is a threshold, and no setting is free.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="confusion-matrix" title="Four ways to be right or wrong">
        <p>
          When the filter flags an email, two things can be true: the email is spam, or it is not.
          That gives four outcomes. A table of their counts is the{' '}
          <KeyTerm id="confusion-matrix">confusion matrix</KeyTerm>.
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>True positive:</strong> spam, flagged. Caught.
          </li>
          <li>
            <strong>False positive:</strong> fine email, flagged. A false alarm.
          </li>
          <li>
            <strong>False negative:</strong> spam, not flagged. Missed.
          </li>
          <li>
            <strong>True negative:</strong> fine email, not flagged. Correctly passed.
          </li>
        </ul>

        <ThresholdExplorer />

        <p>
          Slide the threshold up. Fewer emails cross the line, so false alarms drop, but more spam
          slips through. Slide it down, and the opposite happens. The two mistakes always trade
          against each other, because the spam and the fine emails overlap in score.
        </p>

        <QuickCheck
          question="You raise the threshold from 0.5 to 0.8. What happens to the counts?"
          options={[
            {
              label: 'Fewer false alarms, but more missed spam.',
              correct: true,
              feedback:
                'A higher bar flags fewer emails. Fewer fine emails get flagged, and fewer real spam emails get flagged too.',
            },
            {
              label: 'More false alarms and fewer missed spam.',
              feedback: 'That happens when you lower the threshold. A lower bar flags more emails of both kinds.',
            },
            {
              label: 'Nothing changes. The model is the same.',
              feedback:
                'The model and its scores are the same. But the yes/no decision, and so every count, depends on the threshold.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="precision-and-recall" title="Precision and recall">
        <p>
          Two numbers from the matrix answer the two questions you care about.
        </p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <KeyTerm id="precision">Precision</KeyTerm>: <em>when the filter says spam, how often is
            it right?</em> Out of everything flagged, the share that really is spam.
          </li>
          <li>
            <KeyTerm id="recall">Recall</KeyTerm>: <em>of all the real spam, how much does it
            catch?</em> Out of the real spam, the share that was flagged.
          </li>
        </ul>
        <p>
          Precision protects you from false alarms. Recall protects you from misses. A high threshold
          gives high precision and low recall. A low threshold gives the opposite. And{' '}
          <KeyTerm id="accuracy">accuracy</KeyTerm> mixes everything into one number, which hides the
          rare class.
        </p>

        <CostsFigure />

        <MathReveal
          steps={[
            {
              tex: '\\text{precision} = \\frac{TP}{TP + FP}',
              explain: 'Of the TP + FP emails flagged, TP really are spam.',
            },
            {
              tex: '\\text{recall} = \\frac{TP}{TP + FN}',
              explain: 'Of the TP + FN real spam emails, TP were caught.',
            },
            {
              tex: '\\text{accuracy} = \\frac{TP + TN}{TP + FP + FN + TN}',
              explain: 'The share of all emails that were called correctly.',
            },
          ]}
        >
          <p>
            Every number comes from the four counts. At threshold 0.5 in the widget: TP = 37, FP = 27,
            FN = 8, TN = 228. Precision is 37 ÷ 64 ≈ 58%. Recall is 37 ÷ 45 ≈ 82%. Accuracy is
            265 ÷ 300 ≈ 88%.
          </p>
          <p>
            People sometimes combine precision and recall into one number, the F1 score. It is their
            harmonic mean:{' '}
            <Tex>{'F_1 = \\frac{2 \\cdot \\text{precision} \\cdot \\text{recall}}{\\text{precision} + \\text{recall}}'}</Tex>.
            It is low if either one is low.
          </p>
        </MathReveal>

        <QuickCheck
          question="A cancer screening test flags 1 in 100 healthy people by mistake, and misses 1 in 3 sick people. The doctors want to change one thing. What should they work on first?"
          options={[
            {
              label: 'Recall: lower the threshold so fewer sick people are missed, and accept more follow-up tests.',
              correct: true,
              feedback:
                'Missing a sick person is the costly mistake here. A false alarm usually only means another test.',
            },
            {
              label: 'Precision: raise the threshold so every flag is right.',
              feedback:
                'That would miss even more sick people. For screening, a false alarm costs far less than a miss.',
            },
            {
              label: 'Accuracy, since it is the one number that counts everything.',
              feedback:
                'When most people are healthy, accuracy is dominated by the healthy majority and hides the misses.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="roc-and-auc" title="One curve for every threshold">
        <p>
          The confusion matrix grades one threshold. What if you want to grade the <em>model</em>, no
          matter where you cut? Sweep the threshold from high to low. At each stop, record the share
          of spam caught (recall) and the share of fine emails wrongly flagged (the false-alarm
          rate). Plot the pairs, and you get the{' '}
          <KeyTerm id="roc-curve">ROC curve</KeyTerm>.
        </p>

        <RocExplorer />

        <p>
          A model that guesses at random follows the dashed diagonal: the share of fine emails it
          flags equals the share of spam it catches. A good model bulges into the top-left corner. The{' '}
          <KeyTerm id="auc">AUC</KeyTerm>, the area under the curve, sums that up in one number. 1 is
          perfect. 0.5 is guessing.
        </p>
        <KeyIdea title="What AUC means in words">
          <p>
            Pick one spam email and one fine email at random. The AUC is the chance that the spam
            email gets the higher score. An AUC of 0.94 means the model ranks a random spam email
            above a random fine email 94 times out of 100.
          </p>
        </KeyIdea>

        <MathReveal
          steps={[
            {
              tex: '\\text{TPR} = \\text{recall} = \\frac{TP}{TP + FN}, \\qquad \\text{FPR} = \\frac{FP}{FP + TN}',
              explain: 'The two axes: the true-positive rate (recall) and the false-positive rate (false-alarm rate).',
            },
            {
              tex: '\\text{AUC} = P\\big(\\text{score}(\\text{spam}) > \\text{score}(\\text{fine})\\big)',
              explain: 'The area equals the chance that a random spam email outranks a random fine email, counting ties as half.',
            },
          ]}
        >
          <p>
            For the strong filter, the area under the curve is 0.94. We can check it the other way:
            comparing all 45 × 255 pairs of one spam and one fine email, the spam email scores higher
            in 94% of them. Both methods give the same number.
          </p>
        </MathReveal>

        <QuickCheck
          question="A model has an AUC of 0.5. What does that say about it?"
          options={[
            {
              label: 'Its scores are no better than random: it ranks spam above fine emails only half of the time.',
              correct: true,
              feedback:
                'The ROC curve lies on the diagonal. Whatever threshold you pick, you trade false alarms for catches at the same rate as guessing.',
            },
            {
              label: 'It is right 50% of the time, so half of its calls are wrong.',
              feedback:
                'AUC is not accuracy. It measures how well the scores rank spam above fine emails, over every threshold.',
            },
            {
              label: 'It is a good model, because 0.5 is in the middle.',
              feedback: 'The scale runs from 0.5 (guessing) to 1 (perfect). 0.5 is the bottom of the useful range.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="in-practice" title="In practice">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Choose the threshold with validation data, not the test set.</strong> Use{' '}
            <LessonLink slug="cross-validation" /> to compare filters, then set the threshold from the
            costs of each mistake. Grade the final choice once on the test set.
          </li>
          <li>
            <strong>Say which class is the “positive”.</strong> Precision and recall change if you swap
            the labels. Name the rare or important class as positive.
          </li>
          <li>
            <strong>Look at more than AUC when positives are rare.</strong> With very few positives, a
            handful of flags can look good on an ROC curve and still be mostly false alarms. A
            precision–recall curve shows that more clearly.
          </li>
          <li>
            <strong>More than two classes?</strong> Compute precision and recall for each class, then
            average them.
          </li>
        </ul>
        <Note title="Honest caveat">
          <p>
            The scores in this lesson are simulated, so the numbers are the same for every reader. A
            real filter would give different counts, but the same trade-offs.
          </p>
        </Note>
      </LessonSection>
    </LessonLayout>
  )
}
