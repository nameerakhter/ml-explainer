import { createFileRoute } from '@tanstack/react-router'

import {
  KeyTerm,
  LessonLink,
  LessonPage,
  MathReveal,
  QuickCheck,
  Recap,
} from '../-track-supervised'

import BootstrapDraw from './-components/bootstrap-draw'
import ForestVote from './-components/forest-vote'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'Wisdom of the crowd' },
  { id: 'bootstrap', title: 'Different data for each tree' },
  { id: 'vote', title: 'The forest votes' },
  { id: 'why', title: 'Why it works' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/random-forests/')({
  head: () => ({ meta: [{ title: 'Random forests — ML Explainer' }] }),
  component: RandomForestsPage,
})

function RandomForestsPage() {
  return (
    <LessonPage slug="random-forests" sections={SECTIONS}>
      <ExplainerSection id="question" title="Wisdom of the crowd">
        <p>
          At a country fair, visitors guess the weight of an ox. Most single guesses are far off. But
          the average of hundreds of guesses lands remarkably close to the real weight. The errors
          point in different directions, so they cancel out.
        </p>
        <p>
          In the <LessonLink slug="decision-trees">decision trees</LessonLink> lesson, one deep tree
          drew sharp little boxes around odd pets, and small changes in the data could change the whole
          tree. A tree is like one guesser at the fair: often right, sometimes wildly wrong. This lesson
          asks: what if we grow many different trees on our cats and dogs, and let them vote?
        </p>
        <ExplainerCallout variant="analogy" title="Asking a panel, not one expert">
          <p>
            One doctor can misread a scan. A panel of doctors, each of whom trained at a different
            hospital, rarely makes the same mistake at the same time. Their majority opinion is more
            reliable than any single one, as long as they do not all think alike.
          </p>
        </ExplainerCallout>
        <p>
          That last condition is the hard part. If we train 50 trees on the same pets with the same
          rules, we get 50 copies of the same tree. Their vote is no better than one. We need trees that
          are each good, but different.
        </p>
      </ExplainerSection>

      <ExplainerSection id="bootstrap" title="Different data for each tree">
        <p>
          The first trick: give each tree a slightly different training set. We do not have more pets,
          so we resample the ones we have. Pick a pet at random, write it down, put it back, and repeat
          until you have as many picks as pets. Some pets get picked twice or more; others are not
          picked at all.
        </p>

        <BootstrapDraw />

        <p>
          A sample drawn this way is a{' '}
          <KeyTerm definition="A sample of the same size as the data, drawn at random with replacement. Some examples appear several times, others not at all.">
            bootstrap sample
          </KeyTerm>
          . On average it holds about 63% of the different pets, and leaves about 37% out. The pets left
          out are called{' '}
          <KeyTerm definition="The examples that were not drawn into a tree's bootstrap sample. That tree never saw them, so they can test it fairly.">
            out-of-bag
          </KeyTerm>{' '}
          for that tree. Training many models on bootstrap samples and combining their votes is called{' '}
          <KeyTerm definition="Bootstrap aggregating: train many models on different bootstrap samples and combine them by voting or averaging.">
            bagging
          </KeyTerm>{' '}
          (from <strong>b</strong>ootstrap <strong>agg</strong>regat<strong>ing</strong>).
        </p>

        <MathReveal>
          <p>
            With n pets, the chance that one particular pet is not chosen in one pick is{' '}
            <MathFormula>{'1 - \\tfrac{1}{n}'}</MathFormula>. The picks are independent, so the chance it
            is never chosen in n picks is
          </p>
          <MathFormula block>{'\\left(1 - \\frac{1}{n}\\right)^n \\approx e^{-1} \\approx 0.37 \\quad \\text{for large } n'}</MathFormula>
          <p>
            For our 39 pets it is (38/39)³⁹ ≈ 0.363. So about 36% of the pets are out of bag for each
            tree, and about 64% are in its sample.
          </p>
        </MathReveal>

        <QuickCheck
          question="You draw a bootstrap sample of 39 picks from 39 pets. How many different pets does it contain?"
          options={[
            {
              label: 'Always exactly 39',
              feedback: 'Pets are put back after each pick, so some are picked more than once. That leaves less room for the others.',
            },
            {
              label: 'Usually around 25, because some pets are picked more than once',
              correct: true,
              feedback: 'Right. About 63% of 39 is 25. The exact number changes from sample to sample.',
            },
            {
              label: 'Usually around 10',
              feedback: 'That would need many repeats. On average, about 63% of the pets appear at least once.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="vote" title="The forest votes">
        <p>
          The second trick: at each split, a tree may only look at a random subset of the features. Our
          pets have just two features, so each question is drawn from one randomly chosen feature,
          weight or height. This stops every tree from asking the same strong first question, so the
          trees disagree more, and the vote becomes more useful. A bagged forest of trees with this
          extra randomness is a{' '}
          <KeyTerm definition="Many decision trees, each grown on a bootstrap sample and limited to a random subset of features at each split. It predicts by majority vote (or by averaging, for numbers).">
            random forest
          </KeyTerm>
          .
        </p>

        <ForestVote />

        <p>
          With one tree, the map has hard edges and small boxes around single pets. As trees are added,
          the boxes from different trees overlap and blend. The map gets smoother, and its color
          strength shows how sure the forest is. Where trees disagree, the color is pale. That is
          useful information: the forest can tell you which pets are hard to call.
        </p>
        <p>
          The scores under the slider use the out-of-bag pets. Each pet is judged only by the trees that
          never saw it, a bit like a free{' '}
          <LessonLink slug="train-test-split">test set</LessonLink>. The forest beats a single tree
          on this data. Turn off random features (plain bagging) and the trees agree more with each
          other, and the forest score usually drops.
        </p>
        <ExplainerCallout variant="note" title="Honest numbers">
          <p>
            With only 39 pets, the scores jump around when you grow a new forest. The gain from a forest
            is real but modest here, a few percentage points. On large, real datasets with many
            features, random forests are among the most reliable models you can use without much tuning.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="why" title="Why it works">
        <p>
          Each deep tree makes two kinds of mistakes. Some are systematic: the whole method gets the
          same region wrong. Others are random: a tree draws a box around a pet that happened to be in
          its sample. The random mistakes of different trees point in different directions, so in the
          vote they cancel out, like the ox guesses at the fair. The systematic ones do not cancel. The
          lesson on <LessonLink slug="bias-variance">bias and variance</LessonLink> gives these two kinds
          of error their proper names.
        </p>

        <MathReveal label="Show the math (averaging)">
          <p>
            Suppose each tree’s prediction has random spread (variance) σ², and any two trees are
            correlated by ρ. The average of B trees has variance
          </p>
          <MathFormula block>{'\\rho\\,\\sigma^2 + \\frac{1-\\rho}{B}\\,\\sigma^2'}</MathFormula>
          <p>
            More trees (larger B) shrink the second term towards 0. The first term only shrinks if the
            trees are less alike (smaller ρ), which is exactly what bootstrap samples and random features
            do. That is why adding trees never makes a forest overfit more; it only stops helping.
          </p>
        </MathReveal>

        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Strengths:</strong> accurate out of the box, hard to overfit by adding trees, works
            with many features, needs no feature scaling, and gives a free out-of-bag score.
          </li>
          <li>
            <strong>Costs:</strong> hundreds of trees are slower and use more memory than one, and you
            can no longer read the model as one flowchart.
          </li>
          <li>
            <strong>Regression too:</strong> to predict a number, average the trees’ predictions instead
            of voting.
          </li>
        </ul>

        <QuickCheck
          question="Why does a random forest use random features at each split, and not only bootstrap samples?"
          options={[
            {
              label: 'To make each tree faster to train',
              feedback: 'It does make trees a bit faster, but that is a side effect. The main reason is about the vote.',
            },
            {
              label: 'To make the trees less alike, so their mistakes cancel out better in the vote',
              correct: true,
              feedback:
                'Right. If every tree asks the same strong question first, the trees stay similar and make the same mistakes. Random features force variety.',
            },
            {
              label: 'Because trees cannot use more than one feature',
              feedback: 'A normal tree can use every feature at every split. The forest limits this on purpose.',
            },
          ]}
        />
        <p>
          Bagging grows trees side by side, independently. The next lesson grows trees one after
          another, where each new tree tries to fix the mistakes of the ones before it.
        </p>
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Draw a bootstrap sample and explain why about 37% of the data is left out of it.',
            'Describe a random forest: many trees on bootstrap samples, random features at each split, majority vote.',
            'Explain why the vote is more reliable than one tree: random mistakes cancel out.',
            'Use out-of-bag pets as a free estimate of accuracy on new data.',
            'Say why random features matter: they make the trees less alike.',
          ]}
          nextSlug="gradient-boosting"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
