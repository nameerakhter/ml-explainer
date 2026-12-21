import { createFileRoute } from '@tanstack/react-router'

import DescentExplorer from './-components/descent-explorer'
import ScalingExplorer from './-components/scaling-explorer'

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

export const Route = createFileRoute('/_app/feature-scaling/')({
  head: () => ({ meta: [{ title: 'Feature scaling — ML Explainer' }] }),
  component: FeatureScalingPage,
})

function FeatureScalingPage() {
  return (
    <LessonLayout
      slug="feature-scaling"
      intro="See why the units of your inputs can make training crawl, and how to fix it before the model starts."
      recap={[
        'explain why features on very different scales slow down gradient descent',
        'standardize or min–max scale a feature, and say when each one fits',
        'learn the scaling numbers from the training days only, then reuse them',
        'name which models need scaling and which do not',
      ]}
    >
      <LessonSection id="the-question" title="The real question">
        <p>
          Your ice-cream stand has two clues for predicting sales now: the noon temperature in °C
          (10 to 38) and the number of beach visitors, in thousands (0.3 to 3.4). You train a linear
          model on 60 days, with gradient descent, as in <LessonLink slug="gradient-descent" />.
        </p>
        <p>
          Here is something odd. If you had written the visitors in <em>single people</em> (300 to
          3,400) instead of thousands, the model would predict exactly the same sales. But training
          would behave very differently. Why would a change of <em>units</em> matter?
        </p>
        <Analogy title="A long, narrow canyon">
          <p>
            Imagine walking downhill to the lowest point. In a round bowl, every direction downhill
            leads to the bottom. In a long, narrow canyon, the walls are steep and the floor slopes
            gently. If you take big steps, you bounce from wall to wall. If you take tiny steps, you
            hardly move along the floor. Features on different scales turn the loss into that canyon.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="two-rulers" title="Two features, two rulers">
        <p>
          Temperature changes by about 27 units across our days. Visitors, in thousands, change by
          about 3. They measure different things, so the sizes of their numbers mean nothing. Still,
          a model sees only numbers. Many methods add up differences between features, and they will
          listen mostly to the one with the larger numbers.
        </p>
        <p>
          <KeyTerm id="feature-scaling">Feature scaling</KeyTerm> rewrites each feature so that they
          live on similar scales. Two common ways:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <KeyTerm id="standardization">Standardization</KeyTerm>: subtract the mean, then divide
            by the standard deviation. Afterwards the feature has mean 0 and standard deviation 1.
          </li>
          <li>
            <KeyTerm id="min-max-scaling">Min–max scaling</KeyTerm>: subtract the smallest value,
            then divide by the range. Afterwards the feature runs from 0 to 1.
          </li>
        </ul>

        <ScalingExplorer />

        <p>
          Both fixes put the two features on a common ruler. They differ when an extreme day shows
          up. Min–max scaling uses the single smallest and largest values, so one festival day
          decides the scale for everyone else. Standardization uses all the days, so it reacts less
          to one extreme value, but it still reacts.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'x_{\\text{std}} = \\frac{x - \\mu}{\\sigma}',
              explain: (
                <>
                  <Tex>{'\\mu'}</Tex> is the mean and <Tex>{'\\sigma'}</Tex> the standard deviation of that
                  feature, both measured on the training days.
                </>
              ),
            },
            {
              tex: 'x_{\\text{minmax}} = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}',
              explain: 'The smallest training value maps to 0 and the largest to 1.',
            },
            {
              tex: 'w_j^{\\text{std}} = w_j \\cdot \\sigma_j',
              explain: 'A weight in standardized units is the raw weight times the feature’s standard deviation.',
            },
          ]}
        >
          <p>
            Scaling changes the numbers you feed in, not the information. A linear model can reach the
            same predictions either way. Only the weights are written in different units. A weight
            of about 5.25 cups per °C and a weight of 41 cups per standard deviation of temperature (σ ≈ 7.8 °C) say the
            same thing.
          </p>
        </MathReveal>

        <QuickCheck
          question="You write the visitors in single people (300 to 3,400) instead of thousands, and do not scale. What changes for a linear model trained with gradient descent?"
          options={[
            {
              label: 'The best predictions stay the same, but training becomes much slower or less stable.',
              correct: true,
              feedback:
                'The best weight for visitors becomes 1,000 times smaller, but the loss bowl gets much longer and narrower. Gradient descent needs tiny steps to stay stable, and then crawls.',
            },
            {
              label: 'The predictions get worse, because the numbers are bigger.',
              feedback:
                'The best possible predictions are identical. Only the weights change units. The trouble is in how fast you can find them.',
            },
            {
              label: 'Nothing changes. A model does not care about units.',
              feedback:
                'The best fit does not care. The route to it does: gradient descent sees raw numbers, so units change the shape of the problem.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="the-landscape" title="What scaling does to the landscape">
        <p>
          Here is the same model on the same 60 days, with only the scaling changed. To keep the
          picture flat, we subtract each feature’s average and the average sales first. Then the model
          has just two weights, and the loss is a landscape over them. The rings join weights with
          equal loss. Both pictures use the same number of cups per tick on both axes, because
          gradient descent sees raw numbers, not our units.
        </p>

        <DescentExplorer />

        <p>
          With raw features, the rings are long, thin ovals. Steps along the steep wall (the
          temperature weight) are easy, and the largest safe step is small. Along the floor (the
          visitors weight) that same small step moves slowly. With standardized features, the rings
          are nearly round, and a big step goes straight to the bottom.
        </p>
        <KeyIdea title="Why one learning rate cannot fit both">
          <p>
            Gradient descent uses one step size for every weight. The steepest direction sets the
            largest step that is safe. If another direction is 150 times flatter, it moves 150 times
            slower. Scaling makes all directions about equally steep.
          </p>
        </KeyIdea>

        <QuickCheck
          question="With raw features, a friend says: 'Just raise the learning rate until it is fast.' What happens?"
          options={[
            {
              label: 'Past the safe limit, the steep direction overshoots and the loss grows. The flat direction is still slow below it.',
              correct: true,
              feedback:
                'Try it in the widget: push the step size above 1.0. The safe limit is set by the steepest direction, so the flat direction cannot go faster without blowing up the other.',
            },
            {
              label: 'It works: a bigger step is always faster.',
              feedback:
                'Only up to the safe limit. Beyond it, every step jumps across the canyon and lands higher than it started.',
            },
            {
              label: 'Nothing, because the learning rate does not matter.',
              feedback: 'The learning rate matters a lot here: it decides between crawling and blowing up.',
            },
          ]}
        />

        <Note title="Honest caveat">
          <p>
            Scaling fixes unequal <em>scales</em>. It does not fix features that move together. In
            the standardized picture the rings are still a little tilted, because temperature and
            visitors are somewhat related (correlation about 0.26). That costs little here, but strongly
            related features can still slow training.
          </p>
        </Note>
      </LessonSection>

      <LessonSection id="rules" title="Rules for scaling">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Learn the scaling from the training days only.</strong> The mean, the standard
            deviation, the minimum and the maximum are things you <em>learn from data</em>. If you
            compute them on all days, test days leak into training. See{' '}
            <LessonLink slug="train-test-split" />. Inside <LessonLink slug="cross-validation" />,
            learn them again from each round’s training days.
          </li>
          <li>
            <strong>Reuse the same numbers on new data.</strong> Tomorrow’s forecast gets the
            training mean and standard deviation. Do not re-scale tomorrow on its own: one day has no
            spread.
          </li>
          <li>
            <strong>Models that need it:</strong> anything trained with gradient descent, anything
            with a <LessonLink slug="regularization" /> penalty (the penalty compares weights across
            features), and anything built on distances, such as nearest neighbors or support vector
            machines.
          </li>
          <li>
            <strong>Models that do not:</strong> decision trees and forests split on one feature at a
            time, so the scale of a feature does not matter to them.
          </li>
          <li>
            <strong>You do not scale the answer you predict</strong> for ordinary linear regression,
            though some training setups scale it too.
          </li>
        </ul>

        <QuickCheck
          question="You standardize with the mean and standard deviation of all 60 days, then split off 12 test days. What is wrong?"
          options={[
            {
              label: 'Data leakage: the test days helped set the mean and standard deviation. Split first, then learn the scaling on the training days.',
              correct: true,
              feedback:
                'The test days must stay unseen. Learn the mean and standard deviation from the training days, then apply those same numbers to the test days.',
            },
            {
              label: 'Nothing: scaling only rewrites units.',
              feedback:
                'The numbers you divide by were computed with the test days included. That is small leakage, but it is leakage, and it grows with fancier preparation.',
            },
            {
              label: 'You should have scaled the test days separately, on their own mean.',
              feedback:
                'Then the training and test days would sit on different rulers. Always apply the training numbers to new days.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
