import { createFileRoute } from '@tanstack/react-router'

import { KeyTerm } from '../-start-here-kit/key-term'
import { LessonPage } from '../-start-here-kit/lesson-page'
import { MathReveal } from '../-start-here-kit/math-reveal'
import { LessonLink } from '../-start-here-kit/prose'
import { QuickCheck } from '../-start-here-kit/quick-check'
import { Recap } from '../-start-here-kit/recap'

import BallOnCurve from './-components/ball-on-curve'
import Bowl2D from './-components/bowl-2d'

import { ExplainerCallout, ExplainerSection, MathFormula } from '@/components/ml-explainer'

const SECTIONS = [
  { id: 'question', title: 'A question to start' },
  { id: 'loop', title: 'The loop' },
  { id: 'one-knob', title: 'One knob: roll the ball' },
  { id: 'learning-rate', title: 'The learning rate' },
  { id: 'two-knobs', title: 'Two knobs: a bowl' },
  { id: 'stopping', title: 'When to stop' },
  { id: 'recap', title: 'Recap' },
]

export const Route = createFileRoute('/_app/gradient-descent/')({
  head: () => ({ meta: [{ title: 'Gradient descent — ML Explainer' }] }),
  component: GradientDescentPage,
})

function GradientDescentPage() {
  return (
    <LessonPage slug="gradient-descent" sections={SECTIONS}>
      <ExplainerSection id="question" title="A question to start">
        <p>
          Every model you have heard of — the spam filter, the photo tagger, the chatbot — was trained the same basic
          way. Nobody set its millions of knobs by hand. It started with bad, random settings and improved itself,
          one small step at a time.
        </p>
        <p>
          You already have the pieces. A <LessonLink to="loss-functions">loss</LessonLink> says how wrong the model
          is. A <LessonLink to="slopes-and-derivatives">slope</LessonLink> says which way to turn each knob to make it
          less wrong. This lesson puts them together into the most important algorithm in machine learning.
        </p>
        <ExplainerCallout variant="analogy" title="Back to the foggy hill">
          <p>
            You cannot see the valley, but you can feel the slope under your feet. So: feel the slope, take a small
            step downhill, feel again, step again. You do not need a map. You only need to repeat.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="loop" title="The loop">
        <p>
          <KeyTerm definition="A training method: repeatedly measure the slope of the loss for every knob, and move each knob a small step against its slope.">
            Gradient descent
          </KeyTerm>{' '}
          is four lines long:
        </p>
        <ol className="list-decimal space-y-3 pl-6">
          <li>
            <strong>Start somewhere.</strong> Any knob values will do, even bad ones.
          </li>
          <li>
            <strong>Measure the slope</strong> of the loss at the current knob values.
          </li>
          <li>
            <strong>Take a step against the slope:</strong> new value = old value − (step size × slope).
          </li>
          <li>
            <strong>Repeat</strong> until the loss stops going down.
          </li>
        </ol>
        <p>
          The step size is called the{' '}
          <KeyTerm definition="How big each gradient-descent step is: the number the slope is multiplied by. Too small is slow; too big overshoots.">
            learning rate
          </KeyTerm>
          . One pass through steps 2 and 3 is one{' '}
          <KeyTerm definition="One update of the knobs: measure the slope once, step once. Also called a step or an iteration.">
            step
          </KeyTerm>{' '}
          (or iteration).
        </p>
        <ExplainerCallout variant="example" title="One step, with real numbers">
          <p>
            Our ice-cream model starts at <span className="font-mono">w = 1</span> (we keep{' '}
            <span className="font-mono">b</span> at its best value, 84, for now). The loss is 649 and the slope there
            is −257.8. With a learning rate of 0.01:
          </p>
          <p className="font-mono text-sm">new w = 1 − 0.01 × (−257.8) = 1 + 2.58 = 3.58</p>
          <p>
            The loss drops from 649 to 172. The slope was negative, so the step went to the right (up), exactly as
            the last lesson said it should. The next step starts from 3.58, where the slope is gentler (−112.6), so
            the step is smaller: the ball slows down as it nears the bottom, all by itself.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="one-knob" title="One knob: roll the ball">
        <p>
          Here is that loop, running. The curve is the real loss of our ice-cream model as{' '}
          <span className="font-mono">w</span> changes. The ball is the model. Each step, it measures the slope and
          jumps. Start with the “Too small” learning rate, then try the others.
        </p>

        <BallOnCurve />

        <QuickCheck
          question={
            <>
              The slope at the current <span className="font-mono">w</span> is +40 and the learning rate is 0.01. What
              does one step do?
            </>
          }
          options={[
            {
              label: (
                <>
                  <span className="font-mono">w</span> goes down by 0.4
                </>
              ),
              correct: true,
              feedback: 'Step = learning rate × slope = 0.01 × 40 = 0.4, and we move against the slope, so w decreases.',
            },
            {
              label: (
                <>
                  <span className="font-mono">w</span> goes up by 0.4
                </>
              ),
              feedback: 'Right size, wrong direction. A positive slope means uphill is to the right, so step left.',
            },
            {
              label: (
                <>
                  <span className="font-mono">w</span> goes down by 40
                </>
              ),
              feedback: 'The slope is multiplied by the learning rate first. That is what keeps steps small.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="learning-rate" title="The learning rate">
        <p>The learning rate is the one number you must choose yourself. The widget shows all four cases:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Too small (0.002):</strong> every step is safe but tiny. The ball gets there, but it takes dozens
            of steps. With a million knobs and a lot of data, that wastes hours.
          </li>
          <li>
            <strong>Just right (0.01):</strong> big steps while the slope is steep, small steps near the bottom. A
            handful of steps is enough.
          </li>
          <li>
            <strong>Too big (0.03):</strong> each step overshoots the bottom and lands on the other wall. The ball
            zig-zags, and still gets there, but wastefully.
          </li>
          <li>
            <strong>Way too big (0.04):</strong> each jump overshoots by <em>more</em> than the last. The loss goes up
            instead of down, and the ball flies away. This is called{' '}
            <KeyTerm definition="When training gets worse and worse instead of better, usually because the learning rate is too big. The loss grows each step.">
              diverging
            </KeyTerm>
            .
          </li>
        </ul>
        <ExplainerCallout variant="note" title="Honest fine print">
          <p>
            Our bowl is a perfect parabola, so there is one exact best rate: about 0.018 jumps straight to the bottom
            in a single step. Above about 0.0355 it always diverges. Real losses are not this tidy, so in practice
            people try a few values (like 0.1, 0.01, 0.001) and watch the loss chart.
          </p>
        </ExplainerCallout>
        <p>
          Now try the <strong>bumpy loss</strong>. It is made up, but it looks like the losses of real neural
          networks: more than one valley. Start the ball in different places. Gradient descent only feels the ground
          under it, so it rolls into whichever valley is nearest — and may stop in a{' '}
          <KeyTerm definition="A valley in the loss that is lower than everything around it, but not the lowest point overall. Gradient descent can stop there because the slope is zero.">
            local minimum
          </KeyTerm>{' '}
          that is not the best one.
        </p>
        <QuickCheck
          question="Your training loss jumps up and down and gets bigger with every step. What is the most likely cause?"
          options={[
            {
              label: 'The learning rate is too big.',
              correct: true,
              feedback: 'Each step overshoots the valley by more than the last. Make the learning rate smaller.',
            },
            {
              label: 'The learning rate is too small.',
              feedback: 'A tiny rate makes the loss go down slowly and smoothly. It does not make it grow.',
            },
            {
              label: 'The model has reached the bottom.',
              feedback: 'At the bottom the loss stops changing. A growing loss means the ball is moving away.',
            },
          ]}
        />
      </ExplainerSection>

      <ExplainerSection id="two-knobs" title="Two knobs: a bowl">
        <p>
          Real models turn all their knobs at once. With our two knobs, the loss becomes a bowl. Seen from above, it
          is a map with rings: every point on one ring has the same loss, like the height lines on a hiking map. The
          ball now moves in two directions each step: <span className="font-mono">w</span> by its own slope and{' '}
          <span className="font-mono">b</span> by its own slope. Together that is a step against the gradient.
        </p>

        <Bowl2D />

        <p>
          Notice the shape of the path. The bowl is much steeper in the <span className="font-mono">w</span> direction
          than in the <span className="font-mono">b</span> direction (remember: one more cone per degree changes the
          hottest and coldest days by 9 cones, while one more on <span className="font-mono">b</span> changes each day
          by only 1). So the ball first drops quickly into the long valley, then walks slowly along its flat floor.
        </p>
        <p>
          That gives you the hardest part of choosing a learning rate: <strong>one learning rate must work for every
          direction</strong>. The steepest direction sets the limit (above about 0.0355 the path flies off), and the
          flattest direction then moves slowly. Tricks to fix that — momentum, Adam, and rescaling the features — come
          in later lessons.
        </p>
        <MathReveal>
          <p>
            Write the learning rate as <MathFormula>{'\\eta'}</MathFormula> (“eta”). One step of gradient descent on
            both knobs is:
          </p>
          <MathFormula block>{'w \\leftarrow w - \\eta\\,\\frac{\\partial L}{\\partial w}, \\qquad b \\leftarrow b - \\eta\\,\\frac{\\partial L}{\\partial b}'}</MathFormula>
          <p>For our mean squared error the two slopes are:</p>
          <MathFormula block>{'\\frac{\\partial L}{\\partial w} = \\frac{2}{n}\\sum_{i} (\\hat{y}_i - y_i)(t_i - 20), \\qquad \\frac{\\partial L}{\\partial b} = \\frac{2}{n}\\sum_{i} (\\hat{y}_i - y_i)'}</MathFormula>
          <p>
            Why does a big rate diverge? Near the bottom, the loss in the <MathFormula>{'w'}</MathFormula> direction
            is a parabola with curvature <MathFormula>{'c \\approx 56.3'}</MathFormula>. Each step multiplies the
            distance to the bottom by <MathFormula>{'(1 - \\eta c)'}</MathFormula>. If that factor is between −1 and 1,
            the distance shrinks. If <MathFormula>{'\\eta > 2/c \\approx 0.0355'}</MathFormula>, it is below −1: each
            step overshoots further, and the ball flies off. For <MathFormula>{'b'}</MathFormula> the curvature is
            only 2, which is why the ball crawls in that direction.
          </p>
        </MathReveal>
      </ExplainerSection>

      <ExplainerSection id="stopping" title="When to stop">
        <p>The loop needs an end. In practice, people use one of these:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>A fixed number of steps</strong>, chosen ahead of time.
          </li>
          <li>
            <strong>Stop when the loss stops improving</strong>, for example when it drops by less than 0.01% for a
            while.
          </li>
          <li>
            <strong>Stop when the slope is almost zero</strong>, because then the steps are almost zero too.
          </li>
        </ul>
        <p>
          When the loss settles at a low value, we say training has{' '}
          <KeyTerm definition="Training has converged when more steps no longer change the loss in a useful way.">
            converged
          </KeyTerm>
          . For our ice-cream model that bottom is the same line you found by hand in lesson 3 — and the same line{' '}
          <LessonLink to="linear-regression">linear regression</LessonLink> finds.
        </p>
        <QuickCheck
          question="Why does the ball take smaller steps as it gets close to the bottom, even with the same learning rate?"
          options={[
            {
              label: 'Because the slope gets smaller near the bottom.',
              correct: true,
              feedback: 'Step = learning rate × slope. The slope shrinks toward zero at the bottom, so the steps shrink too.',
            },
            {
              label: 'Because the computer lowers the learning rate.',
              feedback: 'In plain gradient descent the learning rate stays fixed. The slope does the slowing.',
            },
            {
              label: 'Because the loss is negative there.',
              feedback: 'Mean squared error is never negative. The steps shrink because the slope shrinks.',
            },
          ]}
        />
        <ExplainerCallout variant="tip" title="One catch">
          <p>
            Every step here used all 12 days to measure the slope. Real datasets have millions of examples, and
            measuring the exact slope over all of them for every step is slow. The next lesson shows the shortcut that
            makes modern training possible.
          </p>
        </ExplainerCallout>
      </ExplainerSection>

      <ExplainerSection id="recap" title="Recap">
        <Recap
          items={[
            'Run gradient descent by hand: new value = old value − learning rate × slope.',
            'Recognize a learning rate that is too small, just right, too big, or diverging.',
            'Explain why gradient descent can stop in a local minimum.',
            'Read a contour map of a two-knob loss and the path the ball takes across it.',
          ]}
          next="stochastic-gradient-descent"
        />
      </ExplainerSection>
    </LessonPage>
  )
}
