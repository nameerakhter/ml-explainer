import { createFileRoute } from '@tanstack/react-router'

import {
  KeyTerm,
  LessonLink,
  LessonPage,
  MathReveal,
  QuickCheck,
  Recap,
} from '../-track-supervised'

import BoostingStepper from './-components/boosting-stepper'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'Fix the last mistake' },
  { id: 'rounds', title: 'Round by round' },
  { id: 'rate', title: 'Small steps win' },
  { id: 'gradient', title: 'Why “gradient”?' },
  { id: 'practice', title: 'Boosting in practice' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/gradient-boosting/')({
  head: () => ({ meta: [{ title: 'Gradient boosting — ML Explainer' }] }),
  component: GradientBoostingPage,
})

function GradientBoostingPage() {
  return (
    <LessonPage slug="gradient-boosting" sections={SECTIONS}>
      <ExplainerSection id="question" title="Fix the last mistake">
        <p>
          A golfer’s first shot rarely lands in the hole. It lands somewhere close. The second shot does
          not start over from the tee: it only has to cover the distance that is left. Each shot is
          smaller and fixes what the previous ones missed.
        </p>
        <p>
          <KeyTerm definition="Building a model as a sum of many small models, added one at a time, where each new one is trained to fix the errors of the sum so far.">
            Boosting
          </KeyTerm>{' '}
          builds a model the same way. In{' '}
          <LessonLink slug="random-forests">random forests</LessonLink>, trees grow side by side and
          vote, and none of them knows about the others. In boosting, trees are added one after another,
          and each new tree studies the mistakes of all the trees before it.
        </p>
        <p>
          We return to the car from{' '}
          <LessonLink slug="polynomial-regression">curves &amp; feature engineering</LessonLink>: fuel use
          at different speeds. This time we predict a number, so each tree is a{' '}
          <KeyTerm definition="A decision tree whose leaves hold numbers (the average target of the training examples in that leaf) instead of class labels.">
            regression tree
          </KeyTerm>
          : its leaves hold numbers instead of “cat” or “dog”. The simplest one is a{' '}
          <KeyTerm definition="A decision tree with only one question, so it has two leaves.">
            stump
          </KeyTerm>
          , a tree with only one question.
        </p>
        <ExplainerCallout variant="analogy" title="Editing a draft">
          <p>
            Your first draft of an essay is rough. A friend marks what is wrong. You fix only those
            parts. Then another friend reads the new version and marks what is still wrong. After many
            small rounds of edits, the essay is good, even though no single editor did much.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="rounds" title="Round by round">
        <p>
          Start with the simplest guess: the average fuel use, the same for every speed. Then repeat
          three steps:
        </p>
        <ol className="list-decimal space-y-2 pl-6">
          <li>
            Compute what is still wrong for each training trip: actual fuel minus the model’s
            prediction. These leftovers are called{' '}
            <KeyTerm definition="The error that is left for each example: actual value minus predicted value.">
              residuals
            </KeyTerm>
            .
          </li>
          <li>Grow a small tree that predicts those residuals from speed.</li>
          <li>Add a fraction of that tree’s answer to the model.</li>
        </ol>
        <p>
          Step through it below. The top chart shows the whole model. The middle chart shows the
          residuals (bars) and the small tree that tries to predict them (step line). The bottom chart
          tracks the error.
        </p>

        <BoostingStepper />

        <p>
          In the first round the residuals are large: high at both ends of the speed range, negative in
          the middle. The first stump finds the biggest pattern in them, here “fast trips use more
          fuel”. After it is added, the residuals at high speed shrink, so the next stump looks at the
          next biggest pattern. Step by step, a curve made of many small steps forms. Nobody told the
          model that the curve is U-shaped; it found that out from the residuals.
        </p>

        <QuickCheck
          question="In round 5, what does the new tree learn to predict?"
          options={[
            {
              label: 'The fuel use of each trip',
              feedback: 'Only the very first guess (the average) is about fuel use itself. Every tree after that learns the leftovers.',
            },
            {
              label: 'The errors that the model from rounds 0–4 still makes',
              correct: true,
              feedback: 'Right. Each tree is fitted to the residuals of the sum of all the earlier ones.',
            },
            {
              label: 'The same thing as tree 4, to vote with it',
              feedback: 'That is closer to a random forest. In boosting, trees do not vote: their outputs are added up.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="rate" title="Small steps win">
        <p>
          Why add only a fraction of each tree? The{' '}
          <KeyTerm definition="In boosting, the fraction of each new tree's prediction that is added to the model. Smaller values learn more slowly but usually generalize better.">
            learning rate
          </KeyTerm>{' '}
          plays the same role as in <LessonLink slug="gradient-descent">gradient descent</LessonLink>:
          it sets the step size. With a rate of 1.00, each tree fixes its residuals in full. The
          training error drops very fast, then the model starts to chase the noise in single trips.
          Look at the dashed line for new trips in the error chart: it stops falling and rises again.
        </p>
        <p>
          With a small rate, each tree only nudges the model, so many trees share the work and no single
          tree can bend the model around one odd trip. You need more rounds, but the result usually
          predicts new data better. In practice people pick a small rate and stop adding trees when the
          error on held-out data stops improving. This is called{' '}
          <KeyTerm definition="Stopping training when the error on held-out data stops improving, before the model starts to overfit.">
            early stopping
          </KeyTerm>
          . Unlike a random forest, a boosted model <em>can</em> overfit if you add too many trees.
        </p>
        <ExplainerCallout variant="note" title="Honest numbers">
          <p>
            Our car has only 12 training trips and one smooth curve. Here the degree-3 polynomial from
            the earlier lesson predicts new trips better (error about 0.04) than any boosted model of
            steps (about 0.26 at best). Boosting shines on large tables with many features and messy,
            uneven patterns, where nobody knows the right formula in advance.
          </p>
        </ExplainerCallout>

        <QuickCheck
          question="You lower the learning rate from 1.00 to 0.10. What else should you change?"
          options={[
            {
              label: 'Use more rounds, because each tree now adds less',
              correct: true,
              feedback: 'Right. Small steps need more of them. A rate of 0.10 often needs about 10 times as many trees.',
            },
            {
              label: 'Use fewer rounds, because the model is now more careful',
              feedback: 'Careful steps are also small steps. With too few rounds, the model stays close to the average and underfits.',
            },
            {
              label: 'Nothing, the learning rate does not interact with the number of rounds',
              feedback: 'They are tightly linked: roughly, the rate times the number of rounds sets how far the model can move.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="gradient" title="Why “gradient”?">
        <p>
          In gradient descent, you nudge each weight a small step downhill on the loss. Gradient
          boosting does the same, but the thing it nudges is the list of predictions itself. For squared
          error, the downhill direction for each prediction is exactly its residual: if a trip used 1 L
          more than predicted, the loss goes down fastest by raising that prediction. The new tree is a
          smooth approximation of that downhill direction, which also works for speeds that are not in
          the training data.
        </p>
        <MathReveal>
          <p>
            Write the model after m rounds as <MathFormula>{'F_m(x)'}</MathFormula>, starting from{' '}
            <MathFormula>{'F_0(x) = \\bar{y}'}</MathFormula>. With squared error{' '}
            <MathFormula>{'L = \\tfrac{1}{2}(y - F(x))^2'}</MathFormula>, the negative gradient with
            respect to the prediction is
          </p>
          <MathFormula block>{'-\\frac{\\partial L}{\\partial F(x_i)} = y_i - F(x_i) = r_i \\quad \\text{(the residual)}'}</MathFormula>
          <p>
            Each round fits a small tree <MathFormula>{'h_m'}</MathFormula> to the pairs{' '}
            <MathFormula>{'(x_i, r_i)'}</MathFormula> and takes a step of size η (the learning rate):
          </p>
          <MathFormula block>{'F_m(x) = F_{m-1}(x) + \\eta \\, h_m(x)'}</MathFormula>
          <p>
            For other losses (for example log loss for yes/no answers, as in{' '}
            <LessonLink slug="logistic-regression">logistic regression</LessonLink>), the trees are fitted
            to that loss’s negative gradient instead. That is where the name comes from.
          </p>
        </MathReveal>
      </ExplainerSection>

      <ExplainerSection id="practice" title="Boosting in practice">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Popular libraries:</strong> XGBoost, LightGBM and CatBoost are fast implementations
            of gradient-boosted trees. On tables of numbers and categories (prices, risk scores, sales),
            they are often the most accurate models available.
          </li>
          <li>
            <strong>Main settings:</strong> learning rate, number of trees, and tree depth (usually 3–8
            questions deep, not stumps). Small rates plus early stopping are the usual starting point.
          </li>
          <li>
            <strong>Forest or boosting?</strong> A forest is easier: it is hard to break and needs little
            tuning. Boosting usually reaches higher accuracy, but it needs careful settings and a
            held-out set (see <LessonLink slug="cross-validation">cross-validation</LessonLink>).
          </li>
        </ul>
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Describe boosting: start from the average, then add small trees one at a time.',
            'Explain that each new tree is fitted to the residuals of the model so far.',
            'Use the learning rate and the number of rounds together, and stop early to avoid overfitting.',
            'Explain the name: for squared error, the residuals are the downhill direction (the negative gradient).',
            'Compare boosting with random forests: added in sequence versus voting side by side.',
          ]}
          nextSlug="support-vector-machines"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
