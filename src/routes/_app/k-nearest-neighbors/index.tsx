import { createFileRoute } from '@tanstack/react-router'

import NeighborsExplorer from './-components/neighbors-explorer'
import RegionsExplorer from './-components/regions-explorer'

import {
  Analogy,
  KeyIdea,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  QuickCheck,
} from '@/components/lesson'
import { PETS } from '@/lib/ml/datasets/pets'

const CAT_COUNT = PETS.filter((pet) => pet.label === 0).length
const DOG_COUNT = PETS.length - CAT_COUNT

export const Route = createFileRoute('/_app/k-nearest-neighbors/')({
  head: () => ({ meta: [{ title: 'k-nearest neighbors — ML Explainer' }] }),
  component: KNearestNeighborsPage,
})

function KNearestNeighborsPage() {
  return (
    <LessonLayout
      slug="k-nearest-neighbors"
      recap={[
        'predict a label by finding the k nearest known examples and taking a majority vote',
        'explain why kNN has no real training step (it is a lazy learner)',
        'read a decision-region map and see how k changes it: small k is jagged, large k is too smooth',
        'explain why features must be on similar scales before you measure distance',
        'name the costs: slow predictions on big data and weak results with very many features',
      ]}
    >
      <LessonSection id="question" title="Cat or dog?">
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
        <Analogy title="New in town">
          <p>
            You move to a new town and want to know if a street is quiet. You do not need a theory of
            noise. You ask the few people who live closest to it, and go with what most of them say.
            That is the whole algorithm in this lesson.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="neighbors" title="Ask the neighbors">
        <p>
          Each pet is a point: weight on the horizontal axis, height on the vertical axis (see{' '}
          <LessonLink slug="data-and-features">data &amp; features</LessonLink>). The diamond is the
          mystery pet. The lines connect it to its nearest known pets, and the dashed oval shows how
          far the search reached.
        </p>

        <NeighborsExplorer />

        <p>
          You just ran{' '}
          <KeyTerm id="k-nearest-neighbors">k-nearest neighbors</KeyTerm>{' '}
          (kNN). To label a new example, it does three things:
        </p>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Measure the distance from the new example to every known example.</li>
          <li>Pick the k closest ones. k is a number you choose, like 3 or 7.</li>
          <li>
            Take a{' '}
            <KeyTerm id="majority-vote">majority vote</KeyTerm>{' '}
            of their labels.
          </li>
        </ol>
        <p>
          There is no loss to minimize and no{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>. “Training” is only storing
          the examples. All the work happens when you ask a question. kNN is a{' '}
          <KeyTerm id="lazy-learner">lazy learner</KeyTerm>
          .
        </p>

        <MathReveal
          steps={[
            {
              tex: 'd = \\sqrt{(x_1 - q_1)^2 + (x_2 - q_2)^2}',
              explain:
                'The straight-line (Euclidean) distance from school geometry, between a known pet (x₁, x₂) and the mystery pet (q₁, q₂). With more features you add more squared terms under the root.',
            },
            {
              tex: '\\hat{y} = \\arg\\max_{c} \\; \\#\\{\\, i \\in N_k(q) : y_i = c \\,\\}',
              explain:
                'N_k(q) is the set of the k known examples with the smallest d. The prediction is the most common label among them. In this lesson a tie goes to the class of the single closest neighbor. Libraries use different tie rules; with two classes, an odd k avoids ties completely.',
            },
          ]}
        >
          <p>
            Distance is the only math. Measure it to every known pet, keep the k smallest, and count their labels.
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
      </LessonSection>

      <LessonSection id="choosing-k" title="Choosing k">
        <p>
          Instead of one mystery pet, imagine one at every spot on the chart. Color each spot by the
          answer kNN would give there. You get a map of{' '}
          <KeyTerm id="decision-regions">decision regions</KeyTerm>
          . The edge between the colors is the{' '}
          <KeyTerm id="decision-boundary">decision boundary</KeyTerm>
          . Strong color means a clear vote; pale color means a close vote.
        </p>

        <RegionsExplorer />

        <p>
          k is a{' '}
          <KeyTerm id="hyperparameter">hyperparameter</KeyTerm>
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
      </LessonSection>

      <LessonSection id="distance" title="Fair distances">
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
          <KeyTerm id="feature-scaling">feature scaling</KeyTerm>
          , and it matters for every method that uses distances. The{' '}
          <LessonLink slug="feature-scaling">feature scaling</LessonLink> lesson covers it in depth.
        </p>
        <KeyIdea title="Distance is a choice">
          <p>
            “Nearest” depends on how you measure. Change the units or the scaling and you change the
            neighbors, and so the predictions. Always ask: does this distance match what “similar”
            means for my problem?
          </p>
        </KeyIdea>
      </LessonSection>

      <LessonSection id="limits" title="Strengths and limits">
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
      </LessonSection>
    </LessonLayout>
  )
}
