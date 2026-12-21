import { createFileRoute } from '@tanstack/react-router'

import {
  KeyTerm,
  LessonLink,
  LessonPage,
  MathReveal,
  QuickCheck,
  Recap,
} from '../-track-supervised'

import NeighborsExplorer from './-components/neighbors-explorer'
import RegionsExplorer from './-components/regions-explorer'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'
import { PETS } from '@/lib/ml/datasets/pets'

const SECTIONS = [
  { id: 'question', title: 'Cat or dog?' },
  { id: 'neighbors', title: 'Ask the neighbors' },
  { id: 'choosing-k', title: 'Choosing k' },
  { id: 'distance', title: 'Fair distances' },
  { id: 'limits', title: 'Strengths and limits' },
  { id: 'recap', title: 'Recap' },
]

const CAT_COUNT = PETS.filter((pet) => pet.label === 0).length
const DOG_COUNT = PETS.length - CAT_COUNT

export const Route = createFileRoute('/_app/k-nearest-neighbors/')({
  head: () => ({ meta: [{ title: 'k-nearest neighbors — ML Explainer' }] }),
  component: KNearestNeighborsPage,
})

function KNearestNeighborsPage() {
  return (
    <LessonPage slug="k-nearest-neighbors" sections={SECTIONS}>
      <ExplainerSection id="question" title="Cat or dog?">
        <p>
          A pet-sitting app asks owners for two numbers: their pet’s weight and its height at the
          shoulder. One owner forgot to tick “cat” or “dog”. The pet weighs 6.4 kg and is 27 cm tall.
          Can the app make a good guess?
        </p>
        <p>
          The app already knows {PETS.length} pets: {CAT_COUNT} cats and {DOG_COUNT} dogs. Small dogs
          are lighter than cats, bigger dogs are heavier and taller, and a few dog breeds are about
          the size of a cat. This is our running example for the whole lesson.
        </p>
        <ExplainerCallout variant="analogy" title="New in town">
          <p>
            You move to a new town and want to know if a street is quiet. You do not need a theory of
            noise. You ask the few people who live closest to it, and go with what most of them say.
            That is the whole algorithm in this lesson.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="neighbors" title="Ask the neighbors">
        <p>
          Each pet is a point: weight on the horizontal axis, height on the vertical axis (see{' '}
          <LessonLink slug="data-and-features">data &amp; features</LessonLink>). The diamond is the
          mystery pet. The lines connect it to its nearest known pets, and the dashed oval shows how
          far the search reached.
        </p>

        <NeighborsExplorer />

        <p>
          You just ran{' '}
          <KeyTerm definition="A model that labels a new example by finding the k most similar known examples and taking a majority vote of their labels.">
            k-nearest neighbors
          </KeyTerm>{' '}
          (kNN). To label a new example, it does three things:
        </p>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Measure the distance from the new example to every known example.</li>
          <li>Pick the k closest ones. k is a number you choose, like 3 or 7.</li>
          <li>
            Take a{' '}
            <KeyTerm definition="Each of the k neighbors votes for its own label; the label with the most votes wins.">
              majority vote
            </KeyTerm>{' '}
            of their labels.
          </li>
        </ol>
        <p>
          There is no loss to minimize and no{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>. “Training” is only storing
          the examples. All the work happens when you ask a question. kNN is a{' '}
          <KeyTerm definition="A model that does no work at training time and only stores the data; it computes everything when asked for a prediction.">
            lazy learner
          </KeyTerm>
          .
        </p>

        <MathReveal>
          <p>
            For two features, the distance between a known pet{' '}
            <MathFormula>{'(x_1, x_2)'}</MathFormula> and the mystery pet{' '}
            <MathFormula>{'(q_1, q_2)'}</MathFormula> is the straight-line (Euclidean) distance from
            school geometry:
          </p>
          <MathFormula block>{'d = \\sqrt{(x_1 - q_1)^2 + (x_2 - q_2)^2}'}</MathFormula>
          <p>
            With more features you add more squared terms under the root. Let{' '}
            <MathFormula>{'N_k(q)'}</MathFormula> be the k known examples with the smallest d. The
            prediction is the most common label among them:
          </p>
          <MathFormula block>{'\\hat{y} = \\arg\\max_{c} \\; \\#\\{\\, i \\in N_k(q) : y_i = c \\,\\}'}</MathFormula>
          <p>
            In this lesson a tie goes to the class of the single closest neighbor. Libraries use
            different tie rules; with two classes, an odd k avoids ties completely.
          </p>
        </MathReveal>

        <QuickCheck
          question="What does kNN learn during training?"
          options={[
            {
              label: 'A weight for each feature, found with gradient descent',
              feedback: 'That is linear or logistic regression. kNN has no weights to learn.',
            },
            {
              label: 'Nothing: it stores the examples and does the work when asked',
              correct: true,
              feedback:
                'Right. kNN keeps every example. The only things you choose are k and how to measure distance.',
            },
            {
              label: 'A line that separates cats from dogs',
              feedback:
                'kNN never draws a line on purpose. Borders appear only as a side effect of the votes, as the next widget shows.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="choosing-k" title="Choosing k">
        <p>
          Instead of one mystery pet, imagine one at every spot on the chart. Color each spot by the
          answer kNN would give there. You get a map of{' '}
          <KeyTerm definition="The areas of the input space that a classifier assigns to each class.">
            decision regions
          </KeyTerm>
          . The edge between the colors is the{' '}
          <KeyTerm definition="The border in the input space where a classifier switches from one class to another.">
            decision boundary
          </KeyTerm>
          . Strong color means a clear vote; pale color means a close vote.
        </p>

        <RegionsExplorer />

        <p>
          k is a{' '}
          <KeyTerm definition="A setting you choose before training, such as k in kNN or the degree in polynomial regression. The model does not learn it from the data.">
            hyperparameter
          </KeyTerm>
          : a setting you choose, not something the model learns. Small k trusts single animals too
          much. One unusual pet, or one typo in the data, gets its own island. Large k listens to so
          many animals that it ignores real local detail; at the extreme, it always answers with the
          most common class.
        </p>
        <p>
          The 100% score at k = 1 is a trap: every pet is its own nearest neighbor, so the model checks
          its answers against itself. To pick k fairly, you test on pets the model has not stored. See{' '}
          <LessonLink slug="train-test-split">train/test splits</LessonLink>,{' '}
          <LessonLink slug="cross-validation">cross-validation</LessonLink> and{' '}
          <LessonLink slug="overfitting">overfitting</LessonLink>.
        </p>

        <QuickCheck
          question={`You set k = ${PETS.length}, the number of pets the app knows. What does the model predict for a new pet?`}
          options={[
            {
              label: 'The label of the closest pet',
              feedback: 'That is k = 1. With k equal to all pets, every pet votes, near or far.',
            },
            {
              label: 'Always the most common class in the data, wherever the new pet is',
              correct: true,
              feedback: `Right. All ${PETS.length} pets vote every time, so the result is the same everywhere: the larger class (${DOG_COUNT > CAT_COUNT ? 'dogs' : 'cats'}).`,
            },
            {
              label: 'A random answer',
              feedback: 'kNN has no randomness. The votes are the same for every location, so the answer is too.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="distance" title="Fair distances">
        <p>
          Go back to the first widget and tick “Measure in raw kg and cm”. Now a 1 cm difference counts
          as much as a 1 kg difference. Our pets’ heights spread over about 28 cm, but their weights
          over only about 12 kg. So height gets much more say than weight. The dashed oval squashes into a wide, flat
          ellipse: it reaches only a short way up and down, because each centimeter of height now counts
          as much as a whole kilogram. The vote can change.
        </p>
        <p>
          In this lesson we divide each feature by its range before we measure distance, so both
          features count fairly. This step is called{' '}
          <KeyTerm definition="Rescaling features to similar ranges, so no feature dominates only because of its units.">
            feature scaling
          </KeyTerm>
          , and it matters for every method that uses distances. The{' '}
          <LessonLink slug="feature-scaling">feature scaling</LessonLink> lesson covers it in depth.
        </p>
        <ExplainerCallout variant="tip" title="Distance is a choice">
          <p>
            “Nearest” depends on how you measure. Change the units or the scaling and you change the
            neighbors, and so the predictions. Always ask: does this distance match what “similar”
            means for my problem?
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="limits" title="Strengths and limits">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Simple and flexible.</strong> kNN can draw any border shape, like the box around
            the cats here, which one straight line (as in{' '}
            <LessonLink slug="logistic-regression">logistic regression</LessonLink>) cannot.
          </li>
          <li>
            <strong>Slow to answer with lots of data.</strong> Each prediction measures the distance to
            every stored example. With millions of examples, that is millions of distances per
            question. Real systems use clever indexes to skip most of them.
          </li>
          <li>
            <strong>Struggles with many features.</strong> With hundreds of features, all points end
            up at similar distances from each other, so “nearest” means little. This is one part of
            what people call the curse of dimensionality.
          </li>
          <li>
            <strong>Works for numbers too.</strong> To predict a house price, average the prices of the
            k most similar houses instead of voting. This is kNN regression.
          </li>
        </ul>
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Predict a label by finding the k nearest known examples and taking a majority vote.',
            'Explain why kNN has no real training step (it is a lazy learner).',
            'Read a decision-region map and see how k changes it: small k is jagged, large k is too smooth.',
            'Explain why features must be on similar scales before you measure distance.',
            'Name the costs: slow predictions on big data and weak results with very many features.',
          ]}
          nextSlug="naive-bayes"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
