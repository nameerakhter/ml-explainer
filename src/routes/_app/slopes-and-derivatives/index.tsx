import { createFileRoute } from '@tanstack/react-router'

import TangentExplorer from './-components/tangent-explorer'
import ZoomExplorer from './-components/zoom-explorer'

import {
  Analogy,
  Example,
  KeyIdea,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  QuickCheck,
  Tex,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/slopes-and-derivatives/')({
  head: () => ({ meta: [{ title: 'Slopes: which way is downhill? — ML Explainer' }] }),
  component: SlopesPage,
})

function SlopesPage() {
  return (
    <LessonLayout
      slug="slopes-and-derivatives"
      recap={[
        'Read a slope: its sign says which way is up, its size says how steep.',
        'Find the slope of a curve at one point with a tangent line.',
        'Explain the derivative as “how much the loss changes for a tiny nudge of a knob”.',
        'Describe the gradient as one slope per knob, pointing uphill — so you walk the other way.',
      ]}
    >
      <LessonSection id="question" title="A question to start">
        <p>
          You are on a hillside in thick fog. You cannot see the valley. You want to get down. What do you do?
        </p>
        <p>
          You feel the ground under your feet. If it tilts down to the left, you step left. If it is steep, you are
          probably far from the bottom. If it is flat, you might be there.
        </p>
        <Analogy title="This is exactly the computer’s situation">
          <p>
            In the <LessonLink slug="loss-functions">last lesson</LessonLink> you saw that every knob setting has a loss,
            and the loss values form a valley. A computer with a million knobs cannot “see” that valley. But at its
            current spot it can measure one thing: <strong>which way the ground tilts</strong>. That tilt is the slope.
            This lesson is about that one idea.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="straight" title="Slope of a straight line">
        <p>
          You already know slopes from roads. A road sign that says “10% grade” means: for every 100 metres forward,
          the road climbs 10 metres. The{' '}
          <KeyTerm id="derivative">
            slope
          </KeyTerm>{' '}
          is <strong>rise ÷ run</strong>: how much you go up for each step forward.
        </p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Positive slope:</strong> the line goes up as you move right.
          </li>
          <li>
            <strong>Negative slope:</strong> the line goes down as you move right.
          </li>
          <li>
            <strong>Zero slope:</strong> flat.
          </li>
          <li>
            <strong>Big number (either sign):</strong> steep. Small number: gentle.
          </li>
        </ul>
        <p>
          You have met a slope already: the knob <span className="font-mono">w</span> in our ice-cream model is the
          slope of the model line — extra cones per extra degree. Now we look at a different slope: the slope of the{' '}
          <em>loss</em> curve.
        </p>
      </LessonSection>

      <LessonSection id="curve" title="Slope of a curve">
        <p>
          A curve has no single slope. It is steep in some places and flat in others. So we ask for the slope{' '}
          <em>at one point</em>: the tilt of the ground right under your feet. Draw a straight line that touches the
          curve at that point and runs along it — the{' '}
          <KeyTerm id="tangent-line">
            tangent line
          </KeyTerm>
          . Its slope is the slope of the curve there.
        </p>
        <p>
          Below is the loss of our ice-cream model for every value of <span className="font-mono">w</span> (we hold{' '}
          <span className="font-mono">b</span> at its best value, 84, so only one knob moves). The orange line is the
          tangent. The green arrow shows which way to turn <span className="font-mono">w</span> to go downhill.
        </p>

        <TangentExplorer />

        <p>Three things to notice, because the next lesson is built on them:</p>
        <ol className="list-decimal space-y-3 pl-6">
          <li>
            <strong>The sign tells you the direction.</strong> Negative slope: downhill is to the right, so increase{' '}
            <span className="font-mono">w</span>. Positive slope: decrease it. Always move <em>against</em> the slope.
          </li>
          <li>
            <strong>The size tells you how far away you are.</strong> On this curve, the slope is large far from the
            bottom and shrinks as you get close.
          </li>
          <li>
            <strong>At the bottom, the slope is zero.</strong> That is how you know you have arrived.
          </li>
        </ol>
        <QuickCheck
          question={
            <>
              At your current <span className="font-mono">w</span>, the slope of the loss is +120. What should you do to
              lower the loss?
            </>
          }
          options={[
            {
              label: (
                <>
                  Turn <span className="font-mono">w</span> down a little.
                </>
              ),
              correct: true,
              feedback: 'A positive slope means the loss rises as w grows. So go the other way: decrease w.',
            },
            {
              label: (
                <>
                  Turn <span className="font-mono">w</span> up a little.
                </>
              ),
              feedback: 'That walks uphill. A positive slope means the loss goes up when w goes up.',
            },
            {
              label: 'Nothing — you are at the bottom.',
              feedback: 'At the bottom the slope is 0. A slope of 120 means the ground still tilts.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="zoom" title="Zoom in: the derivative">
        <p>
          How do you measure the slope of a curve at one point, if rise ÷ run needs two points? Take two points very
          close together. The closer they are, the less the curve bends between them, and the better rise ÷ run
          matches the tangent.
        </p>

        <ZoomExplorer />

        <p>
          The slope you get when the run shrinks toward zero is called the{' '}
          <KeyTerm id="derivative">
            derivative
          </KeyTerm>
          . Calculus is the toolkit for finding derivatives with a formula instead of zooming. You do not need it
          here: the computer does the calculus for you. What you need is the meaning:
        </p>
        <MathReveal
          steps={[
            {
              tex: '\\frac{dL}{dw} = \\lim_{h \\to 0} \\frac{L(w + h) - L(w)}{h}',
              explain: (
                <>
                  The derivative of the loss <Tex>{'L'}</Tex> with respect to <Tex>{'w'}</Tex> is written like this.
                </>
              ),
            },
            {
              tex: 'L = \\frac{1}{n}\\sum_i (\\hat{y}_i - y_i)^2, \\qquad \\hat{y}_i = b + w\\,(t_i - 20)',
              explain: 'Our mean squared error, with the ice-cream model as the prediction.',
            },
            {
              tex: '\\frac{dL}{dw} = \\frac{2}{n}\\sum_{i=1}^{n} (\\hat{y}_i - y_i)\\,(t_i - 20)',
              explain:
                'Calculus gives this. In words: for each day, multiply the miss by how far that day is from 20 °C, then average and double.',
            },
            {
              tex: '\\left.\\frac{dL}{dw}\\right|_{w = 2,\\; b = 84} \\approx -201.5',
              explain: 'At w = 2 (and b = 84) this is the same number the zoom widget closes in on.',
            },
          ]}
        >
          <p className="font-medium">
            The derivative says: if I nudge this knob up a tiny bit, how much does the loss change, and in which
            direction?
          </p>
        </MathReveal>
      </LessonSection>

      <LessonSection id="gradient" title="Two knobs: the gradient">
        <p>
          Our model has two knobs. So we ask the slope question twice: “how does the loss change if I nudge{' '}
          <span className="font-mono">w</span>?” and “how does it change if I nudge <span className="font-mono">b</span>?”.
          Each answer is a slope for one knob, with the other knob held still. (Mathematicians call these{' '}
          <em>partial derivatives</em>.)
        </p>
        <p>
          Put the two slopes together and you get the{' '}
          <KeyTerm id="gradient">
            gradient
          </KeyTerm>
          : one slope per knob. For a model with a million knobs, the gradient is a list of a million slopes. Together
          they point in the direction where the loss climbs fastest. Step the opposite way, and you go downhill as
          fast as possible.
        </p>
        <Example title="Real numbers from the ice-cream cart">
          <p>
            Take the model <span className="font-mono">w = 2</span>, <span className="font-mono">b = 60</span> (too
            flat and too low). Its gradient is about <span className="font-mono">(−201.5, −48.2)</span>. Both slopes
            are negative, so the loss drops if you turn <em>both</em> knobs up. And the <span className="font-mono">w</span>{' '}
            slope is much bigger, because the loss reacts more strongly to <span className="font-mono">w</span>: one more cone per degree moves the coldest and hottest days by 9 cones each, while one more on <span className="font-mono">b</span> moves every day by only 1 cone.
          </p>
        </Example>
        <QuickCheck
          question="A model has 3 knobs. How many numbers are in its gradient?"
          options={[
            { label: '1', feedback: 'The gradient has one slope for each knob, not one overall slope.' },
            { label: '3', correct: true, feedback: 'One slope per knob: three knobs, three slopes.' },
            { label: '6', feedback: 'There is no doubling. Each knob gets exactly one slope.' },
          ]}
        />
        <KeyIdea title="You now have every piece">
          <p>
            You can measure how wrong a model is (loss). You can find which way to turn each knob to make it less wrong
            (gradient). Next: turn the knobs a small step against the gradient, measure again, and repeat. That loop is
            gradient descent.
          </p>
        </KeyIdea>
      </LessonSection>

    </LessonLayout>
  )
}
