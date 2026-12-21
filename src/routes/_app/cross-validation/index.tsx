import { createFileRoute } from '@tanstack/react-router'

import ChooseDegreeExplorer from './-components/choose-degree-explorer'
import FoldsExplorer from './-components/folds-explorer'
import SelectionFigure from './-components/selection-figure'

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

export const Route = createFileRoute('/_app/cross-validation/')({
  head: () => ({ meta: [{ title: 'Cross-validation — ML Explainer' }] }),
  component: CrossValidationPage,
})

function CrossValidationPage() {
  return (
    <LessonLayout
      slug="cross-validation"
      intro="Get a fair grade for a model from a small notebook, by taking turns to hold out different days."
      recap={[
        'explain why one small validation set gives a noisy grade',
        'run k-fold cross-validation and read its average grade',
        'use cross-validation to choose a setting, such as the degree or λ',
        'say what k changes, and keep preprocessing inside each fold',
      ]}
    >
      <LessonSection id="the-question" title="The real question">
        <p>
          Your ice-cream notebook is small this time: only <strong>20 days</strong>. In{' '}
          <LessonLink slug="train-test-split" /> you learned to hide some days and grade the model on
          them. But hide 5 of 20 days, and two problems appear.
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            The grade depends on <em>which</em> 5 days you hid. One hot, lucky day can change it by
            many cups.
          </li>
          <li>
            The model trains on only 15 days. You threw away a quarter of your data to get a noisy
            grade.
          </li>
        </ul>
        <p>
          So the question is: how do we get a fair grade from little data, without wasting any of it?
        </p>
        <Analogy title="Five dishes, not one">
          <p>
            A restaurant critic visits once and eats one dish. The cook was having a bad night, and
            the review is unfair. A better critic eats five different dishes on five nights, and
            averages their scores. Cross-validation does the same for a model: it takes several
            exams, each on different days, and averages the grades.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="rotate-the-exam" title="Rotate the exam">
        <p>
          Here is the idea. Cut the notebook into <KeyTerm id="fold">folds</KeyTerm>: groups of days
          of about the same size. Then take turns. In each round, hold out one fold, train on all the
          other days, and grade the model on the held-out fold. After the last round, every day has
          been used for grading exactly once, and for training in all the other rounds. The average of
          the grades is the <KeyTerm id="cross-validation">cross-validation</KeyTerm> score.
        </p>

        <FoldsExplorer />

        <p>
          Look at the bars. Each round gives a different grade, because each round tests different
          days. A single round is like the critic who ate one dish. The average uses all 20 days as
          test days, and each model still trains on most of the data.
        </p>

        <MathReveal
          steps={[
            {
              tex: '\\text{CV}_k = \\frac{1}{k}\\sum_{i=1}^{k} \\text{RMSE}_i',
              explain: (
                <>
                  <Tex>{'\\text{RMSE}_i'}</Tex> is the typical miss of the model from round <Tex>{'i'}</Tex>,
                  on the days of fold <Tex>{'i'}</Tex>. Average the <Tex>{'k'}</Tex> grades.
                </>
              ),
            },
            {
              tex: '\\text{training days per round} = n - \\frac{n}{k}',
              explain: 'With n = 20 and k = 5, each round trains on 16 days and grades on 4.',
            },
            {
              tex: 'k = n \\;\\Rightarrow\\; \\text{leave-one-out}',
              explain: 'With one day per fold, you train n models, each missing a single day.',
            },
          ]}
        >
          <p>
            The score is the average of the k fold grades. Some libraries average the squared misses
            first and take the square root last. The two versions are close, and the idea is the same.
          </p>
        </MathReveal>

        <QuickCheck
          question="You run 5-fold cross-validation on 20 days. How many times is day 7 used to grade a model, and how many times to train one?"
          options={[
            {
              label: 'Graded once, used for training in 4 rounds.',
              correct: true,
              feedback:
                'Day 7 sits in exactly one fold. That round grades on it. In the other 4 rounds it is part of the training days.',
            },
            {
              label: 'Graded in all 5 rounds.',
              feedback:
                'Then no day would ever be used for training. In each round, only the held-out fold is graded.',
            },
            {
              label: 'Never graded, because it is also used to train.',
              feedback:
                'Every day is graded once. In that round the model has not seen it, so the grade stays fair.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="pick-settings" title="Choosing a setting">
        <p>
          The most common job for cross-validation is to <em>choose</em>. In{' '}
          <LessonLink slug="overfitting" /> you chose the degree of a curve. In{' '}
          <LessonLink slug="regularization" /> you chose the penalty strength λ. Both are{' '}
          <KeyTerm id="hyperparameter">hyperparameters</KeyTerm>. Run cross-validation once for every
          candidate, then keep the candidate with the lowest score.
        </p>

        <ChooseDegreeExplorer />

        <p>
          The dashed line is the real miss on 200 future days. In real life you do not have those
          days, so the solid line is all you can see. When the solid line has a low point, the future
          line has one nearby. That is what makes cross-validation useful.
        </p>

        <QuickCheck
          question="Cross-validation says degree 5 has the lowest score, 30 cups. You report 'my model will miss by 30 cups on new days.' What is the catch?"
          options={[
            {
              label:
                'You picked the best of many candidates, so 30 is a little too rosy. Keep a final test set for the honest grade.',
              correct: true,
              feedback:
                'This is the peeking problem from the train/test lesson again. The winner partly won by luck on the folds. Grade the final model once on a test set that played no part in the choice.',
            },
            {
              label: 'None. Cross-validation scores are always honest.',
              feedback:
                'Each single score is fair. But the lowest of many scores is biased low, because the winner got lucky on the folds.',
            },
            {
              label: 'Cross-validation cannot be used to choose a degree.',
              feedback:
                'It can, and it is one of its main uses. The catch is only about reporting the winner’s score.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="one-split-vs-cv" title="Is it better than one split?">
        <p>
          We can test that. Take 200 fresh 20-day notebooks. For each one, choose a degree two ways:
          with a single 15/5 split, and with 5-fold cross-validation. Then check how the chosen model
          really does on 200 future days.
        </p>

        <SelectionFigure />

        <p>
          Cross-validation does not give a perfect choice. It gives a steadier one. The grade from a
          single small split depends too much on which days landed in it, so the pick jumps around.
        </p>
        <KeyIdea title="What you pay">
          <p>
            Cross-validation trains <strong>k models instead of one</strong>. With a model that takes
            hours to train, that is expensive. With a lot of data, one validation set is already
            steady, and you can skip cross-validation.
          </p>
        </KeyIdea>
      </LessonSection>

      <LessonSection id="how-many-folds" title="How many folds?">
        <p>Go back to the widgets above and move k. Two forces pull in opposite directions:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Small k</strong> (like 2) trains each round on a small share of the data. The
            models are weaker than the one you will finally use, so the score is too pessimistic. With
            20 days and k = 2, high degrees train on only 10 days and fall apart.
          </li>
          <li>
            <strong>Large k</strong> (up to leave-one-out, k = n) trains on almost all the data, so
            the score is closer to the truth. But you train k models, and the k models are nearly
            copies of each other.
          </li>
        </ul>
        <p>
          In practice, k = 5 or k = 10 is a good default. Both are cheap enough and rarely far from
          the large-k answer.
        </p>
      </LessonSection>

      <LessonSection id="rules" title="Rules that keep it honest">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Prepare data inside each round.</strong> If you scale the inputs with the average
            of all 20 days, then cross-validate, every held-out fold has already shaped its own
            training data. That is <KeyTerm id="data-leakage">data leakage</KeyTerm>. Compute averages
            and scales from the training days of the round only. The{' '}
            <LessonLink slug="feature-scaling" /> lesson shows how.
          </li>
          <li>
            <strong>Shuffle before folding</strong>, unless order matters. If the notebook is sorted
            by temperature, an unshuffled fold holds only hot days. Our folds are shuffled. For
            classes, keep the class mix the same in each fold.
          </li>
          <li>
            <strong>After choosing, train once on all the data.</strong> The k models from the rounds
            were only for grading. The model you use tomorrow trains on every day.
          </li>
          <li>
            <strong>Time is the exception.</strong> For forecasts, always train on the past and grade
            on the future. Use folds that move forward in time, not random ones.
          </li>
        </ul>
        <Note title="Honest caveat">
          <p>
            The widgets use one seed and one 20-day notebook. Other notebooks give other numbers. The
            simulation figure averages over 200 of them to show the typical behavior.
          </p>
        </Note>

        <QuickCheck
          question="Before 5-fold cross-validation you replace each temperature with (temperature − mean of all 20 days). What is wrong?"
          options={[
            {
              label:
                'Data leakage: the mean includes each held-out fold. Compute it from the training days of each round.',
              correct: true,
              feedback:
                'The held-out days helped set the mean, so they are no longer fully unseen. The effect is small for a mean, but it grows with fancier preparation steps.',
            },
            {
              label: 'Nothing. A mean is just a number.',
              feedback:
                'It is a number computed from the held-out days too. Anything you learn from data must be learned from the training days only.',
            },
            {
              label: 'You must scale after the last round, not before.',
              feedback:
                'The scale must be learned inside every round, from that round’s training days. Doing it once after the last round is too late.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
