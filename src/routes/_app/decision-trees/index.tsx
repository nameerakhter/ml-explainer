import { createFileRoute } from '@tanstack/react-router'

import {
  KeyTerm,
  LessonLink,
  LessonPage,
  MathReveal,
  QuickCheck,
  Recap,
} from '../-track-supervised'

import ImpurityMeter from './-components/impurity-meter'
import SplitBuilder from './-components/split-builder'
import TreeGrower from './-components/tree-grower'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'Twenty questions' },
  { id: 'mixed', title: 'How mixed is a group?' },
  { id: 'split', title: 'Finding the best question' },
  { id: 'grow', title: 'Growing the tree' },
  { id: 'depth', title: 'How deep?' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/decision-trees/')({
  head: () => ({ meta: [{ title: 'Decision trees — ML Explainer' }] }),
  component: DecisionTreesPage,
})

function DecisionTreesPage() {
  return (
    <LessonPage slug="decision-trees" sections={SECTIONS}>
      <ExplainerSection id="question" title="Twenty questions">
        <p>
          In the game of twenty questions, one person thinks of an animal and the other asks yes/no
          questions: “Is it bigger than a cat?” “Does it live in water?” A good player picks questions
          that cut the possibilities in half each time.
        </p>
        <p>
          A{' '}
          <KeyTerm definition="A model that predicts by asking a sequence of yes/no questions about the features, like a flowchart. Each answer leads to the next question, until a leaf gives the prediction.">
            decision tree
          </KeyTerm>{' '}
          is a model that plays this game. We reuse the pets from the{' '}
          <LessonLink slug="k-nearest-neighbors">k-nearest neighbors</LessonLink> lesson: cats and
          dogs, measured by weight and height. The tree must learn which questions to ask, in which
          order, to tell them apart.
        </p>
        <ExplainerCallout variant="analogy" title="A flowchart you can read">
          <p>
            A finished tree is a flowchart: “Is the height at most 32.8 cm? No → dog. Yes → is the
            height at most 23.3 cm? Yes → dog (a small one). No → cat.” A vet could follow it with a pencil. This is why trees are popular in
            medicine, banking and anywhere people must explain a decision.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="mixed" title="How mixed is a group?">
        <p>
          A good question splits the pets into groups that are each mostly one animal. To compare
          questions, we need a number that says how mixed a group is. Two scores are common. Play with
          a bag of 10 pets first.
        </p>

        <ImpurityMeter />

        <p>
          Both curves are 0 when the bag holds one kind of animal and highest when it is half and half.{' '}
          <KeyTerm definition="1 minus the sum of squared class shares. The chance that two random picks from the group have different labels. 0 = pure.">
            Gini impurity
          </KeyTerm>{' '}
          is the chance that two random picks are different animals.{' '}
          <KeyTerm definition="Minus the sum of p·log₂(p) over the classes. The average number of yes/no questions needed to learn the label. 0 = pure.">
            Entropy
          </KeyTerm>{' '}
          comes from information theory: roughly, how many yes/no questions you still need, on average,
          to learn the label. They have different shapes but almost always agree on which group is
          more mixed. A group with a score of 0 is called{' '}
          <KeyTerm definition="A group in which every example has the same label.">pure</KeyTerm>.
        </p>

        <MathReveal>
          <p>
            If a group has a share <MathFormula>{'p_c'}</MathFormula> of class c (for example{' '}
            <MathFormula>{'p_{\\text{cat}} = 0.7'}</MathFormula>), then
          </p>
          <MathFormula block>{'\\text{Gini} = 1 - \\sum_c p_c^2 \\qquad \\text{Entropy} = -\\sum_c p_c \\log_2 p_c'}</MathFormula>
          <p>
            For 7 cats and 3 dogs: Gini = 1 − (0.7² + 0.3²) = 1 − 0.58 = 0.42, and entropy = −(0.7 ·
            log₂ 0.7 + 0.3 · log₂ 0.3) ≈ 0.88 bits. With two classes, Gini tops out at 0.5 and entropy
            at 1 bit.
          </p>
        </MathReveal>

        <QuickCheck
          question="Which group is the most mixed?"
          options={[
            { label: '10 cats, 0 dogs', feedback: 'All cats: this group is pure. Its Gini is 0.' },
            {
              label: '6 cats, 4 dogs',
              correct: true,
              feedback: 'Right. Gini = 1 − (0.36 + 0.16) = 0.48, close to the maximum of 0.5 at a 50/50 mix.',
            },
            { label: '9 cats, 1 dog', feedback: 'Mostly cats, so it is only a little mixed: Gini = 0.18.' },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="split" title="Finding the best question">
        <p>
          A question for a tree is always of the form “is feature ≤ cut-off?”. Pets that answer yes go
          left, the others go right. Try some questions below. A good question makes both sides less
          mixed than the whole group was.
        </p>

        <SplitBuilder />

        <p>
          The score in the last box is the{' '}
          <KeyTerm definition="How much a split lowers the impurity: the parent's impurity minus the size-weighted impurity of the two children. With entropy, it is called information gain.">
            gain
          </KeyTerm>
          : how mixed the group was before, minus how mixed the two sides are after. Each side counts in
          proportion to its size, so a tiny pure side cannot win on its own. With entropy, this number
          is called <strong>information gain</strong>.
        </p>
        <p>
          The computer does exactly what you did, but fully: for each feature, it tries every cut-off
          between two neighboring values and keeps the question with the highest gain. That is all.
          There is no gradient descent and no loss curve. This kind of search is called{' '}
          <KeyTerm definition="Picking the best option for the current step only, without planning ahead.">
            greedy
          </KeyTerm>
          : it takes the best question now and never goes back to reconsider.
        </p>

        <MathReveal>
          <p>
            For a node with n pets, split into a left side with <MathFormula>{'n_L'}</MathFormula> pets
            and a right side with <MathFormula>{'n_R'}</MathFormula> pets, using impurity I (Gini or
            entropy):
          </p>
          <MathFormula block>{'\\text{gain} = I(\\text{parent}) - \\left( \\frac{n_L}{n} I(\\text{left}) + \\frac{n_R}{n} I(\\text{right}) \\right)'}</MathFormula>
          <p>
            Candidate cut-offs are the midpoints between neighboring distinct values. With n pets and d
            features, that is at most d·(n − 1) questions to score per node. This algorithm is called
            CART (classification and regression trees).
          </p>
        </MathReveal>

        <QuickCheck
          question="A question puts 1 pure cat on one side and the other 38 pets, still mixed, on the other side. Is it a good question?"
          options={[
            {
              label: 'Yes, because one side is perfectly pure',
              feedback:
                'The pure side holds only 1 of 39 pets, so it counts for very little. The big side is about as mixed as before, so the gain is close to 0.',
            },
            {
              label: 'No, because the gain weights each side by its size, and the big side barely changed',
              correct: true,
              feedback: 'Right. This is why gain uses size-weighted impurity.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="grow" title="Growing the tree">
        <p>
          One question is not enough: the yes side above is still mixed. So the tree repeats the same
          search inside each side, and again inside those, until a group is pure or a limit is reached.
          Each final group is a{' '}
          <KeyTerm definition="An end node of a tree. It holds the training examples that reached it and predicts their most common label.">
            leaf
          </KeyTerm>
          . A leaf predicts the most common animal among the training pets that reached it.
        </p>
        <p>
          On the map, every question draws a straight line, always parallel to an axis, so the tree cuts
          the space into boxes. Click a node in the diagram to see its box, or click the map to find the
          leaf for that spot.
        </p>

        <TreeGrower />

        <p>
          To predict a new pet, the tree starts at the top (the{' '}
          <KeyTerm definition="The first node of a tree, which holds all training examples and asks the first question.">
            root
          </KeyTerm>
          ) and follows the yes/no answers down to a leaf. A depth-6 tree needs at most 6 questions,
          no matter how many pets it was trained on. That makes trees very fast at prediction time, the
          opposite of kNN.
        </p>
      </ExplainerSection>

      <ExplainerSection id="depth" title="How deep?">
        <p>
          With enough depth, the tree gets every training pet right. But look at the map: it draws tiny
          boxes around single unusual pets. Those boxes are memorized noise, not a real pattern, and a
          new pet that lands there will likely be mislabeled. This is{' '}
          <LessonLink slug="overfitting">overfitting</LessonLink> again, the same problem as a very high
          degree in <LessonLink slug="polynomial-regression">polynomial regression</LessonLink> or k = 1
          in kNN.
        </p>
        <p>
          The usual fixes are limits you choose in advance: a maximum depth, a minimum number of pets
          per leaf, or growing the full tree and then cutting back weak branches (pruning). Pick the
          limits with data the tree has not seen (see{' '}
          <LessonLink slug="cross-validation">cross-validation</LessonLink>).
        </p>
        <ExplainerCallout variant="tip" title="Strengths and weaknesses">
          <p>
            Trees need no feature scaling (a question about kg does not care about cm), handle mixed
            feature types, and are easy to explain. But one tree is <strong>unstable</strong>: move a
            few pets and the first question can change, which changes everything below it. The next
            lesson turns this weakness into a strength.
          </p>
        </ExplainerCallout>

        <QuickCheck
          question="Your tree is right on 100% of training pets. What should you check next?"
          options={[
            {
              label: 'Nothing, it is perfect',
              feedback: 'A deep tree can always reach 100% on its training data by drawing tiny boxes. That says little about new pets.',
            },
            {
              label: 'How well it does on pets it has not seen',
              correct: true,
              feedback: 'Right. Only new data tells you if the tree learned a pattern or memorized noise.',
            },
            {
              label: 'Whether the features are scaled',
              feedback: 'Trees compare one feature to a cut-off at a time, so scaling does not change them.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Read a decision tree as a flowchart of yes/no questions that ends in a leaf.',
            'Measure how mixed a group is with Gini impurity or entropy.',
            'Score a split with gain, and explain how the tree greedily searches every cut-off.',
            'Link the tree diagram to the boxes it draws on the map.',
            'Explain why a very deep tree overfits, and name ways to limit it.',
          ]}
          nextSlug="random-forests"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
