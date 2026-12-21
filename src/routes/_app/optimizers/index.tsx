import { createFileRoute } from '@tanstack/react-router'

import OptimizerRace from './-components/optimizer-race'

import {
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
import { runDevChecks } from '@/lib/ml/dev-checks'
import { LOSS_SURFACES, surfaceGradientError } from '@/lib/ml/loss-surfaces'
import { raceSanityError, zigzagCount } from '@/lib/ml/optimizer-race'

if (import.meta.env.DEV) {
  runDevChecks('optimizers', {
    'valley gradient': () => surfaceGradientError(LOSS_SURFACES.valley),
    'banana gradient': () => surfaceGradientError(LOSS_SURFACES.banana),
    'pothole gradient': () => surfaceGradientError(LOSS_SURFACES.pothole),
    'race sanity (valley loss falls, pothole traps SGD but not momentum)': raceSanityError,
  })
}

export const Route = createFileRoute('/_app/optimizers/')({
  head: () => ({
    meta: [{ title: 'Momentum, RMSProp & Adam — ML Explainer' }],
  }),
  component: OptimizersPage,
})

function OptimizersPage() {
  return (
    <LessonLayout
      slug="optimizers"
      recap={[
        'Say why plain gradient descent zigzags in a narrow valley and stalls in a dip.',
        'Explain momentum as a running average of steps: zigzags cancel, steady pushes add up.',
        'Explain RMSProp as dividing each weight’s step by the recent size of its gradients.',
        'Describe Adam as momentum plus RMSProp, with a bias correction for the first steps.',
        'Remember that no optimizer fixes a bad learning rate, and that toy surfaces only hint at real ones.',
      ]}
    >
      <LessonSection id="problem" title="Plain gradient descent can be slow, or stuck">
        <p>
          You already know the basic rule from{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>:
          measure the slope, then take a step downhill. In{' '}
          <LessonLink slug="stochastic-gradient-descent">
            stochastic gradient descent
          </LessonLink>{' '}
          the slope comes from a small random batch. Both use one rule: new
          weight = old weight − <KeyTerm id="learning-rate">learning rate</KeyTerm>{' '}
          × <KeyTerm id="gradient">gradient</KeyTerm>.
        </p>
        <p>
          That rule is simple. It is also easy to fool. A rule that turns
          gradients into steps is called an{' '}
          <KeyTerm id="optimizer">optimizer</KeyTerm>. Plain gradient descent is
          the simplest one. This lesson races three smarter ones against it.
        </p>
        <p>
          Our running example is a ball rolling on a landscape. The two weights
          are the ball&apos;s position. The loss is the height. We look from
          above, like a hiking map: each line joins points of equal loss, and
          lines close together mean a steep slope. Two landscapes cause trouble:
        </p>
        <ul>
          <li>
            <strong>A long, narrow valley.</strong> The walls are steep, and the
            floor slopes gently toward the exit. The gradient mostly points at
            the nearest wall, not along the floor. A big step bounces from wall
            to wall (a <em>zigzag</em>). A small step creeps along the floor.
          </li>
          <li>
            <strong>A pothole.</strong> A small dip sits on the way to the real
            minimum. At the bottom of the dip the slope is zero, so plain
            gradient descent stops there. This is a{' '}
            <KeyTerm id="local-minimum">local minimum</KeyTerm>.
          </li>
        </ul>
      </LessonSection>

      <LessonSection id="race" title="The race">
        <p>
          Four balls start at the same point. Each follows a different
          optimizer. Press Play and watch the paths. The chart under the map
          shows how far each one still is from the lowest loss, so a line that
          dives faster is winning.
        </p>

        <OptimizerRace
          title="Four optimizers, one landscape"
          description="Pick a surface, press Play, then change the learning rate."
          surfaces={['valley', 'banana', 'pothole']}
          optimizers={['sgd', 'momentum', 'rmsprop', 'adam']}
          showNoise
          goals={(info) => {
            const sgd = info.race.racers.find((r) => r.name === 'sgd')!
            return [
              {
                id: 'zigzag',
                label: 'On the valley, make SGD zigzag from wall to wall.',
                done: info.surfaceId === 'valley' && zigzagCount(sgd) >= 4,
              },
              {
                id: 'pothole',
                label: 'On the pothole, find a run where SGD gets stuck but momentum escapes.',
                done: info.surfaceId === 'pothole' && info.status.sgd === 'stuck' && info.status.momentum === 'arrived',
              },
              {
                id: 'blowup',
                label: 'Raise the learning rate until one optimizer blows up.',
                done: info.race.racers.some((r) => r.diverged),
              },
            ]
          }}
        />

        <p>
          Each optimizer starts with a learning rate that works well on the
          surface at 1×. The slider multiplies all four at once. Turn on noisy
          gradients to mimic the random mini-batches of SGD: every path
          wiggles.
        </p>

        <QuickCheck
          question="On the pothole, plain SGD stops in the dip. Why?"
          options={[
            {
              label: 'The learning rate is too big, so it overshoots.',
              feedback:
                'Overshooting would throw it out of the dip, not hold it there. A bigger rate can even get it out.',
            },
            {
              label: 'At the bottom of the dip the gradient is about zero, so the steps shrink to nothing.',
              correct: true,
              feedback:
                'Yes. A step is learning rate × gradient. With no slope there is no step. SGD has no memory of the speed it had on the way in.',
            },
            {
              label: 'The dip is the lowest point on the surface.',
              feedback:
                'The dip is only a local minimum. The real minimum is further right, and the loss there is lower.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="momentum" title="Momentum: a ball with inertia">
        <p>
          A real ball does not stop the moment the slope flattens. It keeps
          rolling in the direction it was already moving.{' '}
          <KeyTerm id="momentum">Momentum</KeyTerm> gives the weights that
          inertia. Instead of stepping with the current gradient only, the
          optimizer keeps a running velocity: a blend of all recent gradients.
        </p>
        <p>
          That has two effects. In a valley, the sideways pushes alternate left,
          right, left, so they cancel. The small push along the floor stays the
          same every step, so it adds up and the ball speeds up. In a pothole,
          the speed carries the ball over the lip.
        </p>

        <OptimizerRace
          title="SGD against momentum"
          description="Same valley, two optimizers."
          surfaces={['valley']}
          optimizers={['sgd', 'momentum']}
          goals={(info) => [
            {
              id: 'both',
              label: 'Let both balls reach the minimum. Which one gets there first?',
              done: info.status.sgd === 'arrived' && info.status.momentum === 'arrived',
            },
            {
              id: 'blowup',
              label: 'Raise the learning rate until SGD blows up while momentum still arrives.',
              done: info.status.sgd === 'diverged' && info.status.momentum === 'arrived',
            },
          ]}
        />

        <MathReveal
          steps={[
            {
              tex: 'v \\leftarrow \\beta\\, v + g',
              explain: (
                <>
                  <Tex>v</Tex> is the velocity. <Tex>g</Tex> is the gradient now.{' '}
                  <Tex>{'\\beta'}</Tex> (beta, often 0.9) says how much of the old velocity to keep.
                </>
              ),
            },
            {
              tex: 'w \\leftarrow w - \\eta\\, v',
              explain:
                'The step uses the velocity v, not the raw gradient. With β = 0 the velocity is just g, and this is plain SGD.',
            },
            {
              tex: '\\text{steady } g:\\quad v \\to \\frac{g}{1-\\beta} = 10\\,g \\quad (\\beta = 0.9)',
              explain:
                'A push that repeats builds up to 10 times its size. Pushes that flip sign cancel instead. This is also why the race gives momentum a smaller learning rate than SGD.',
            },
          ]}
        >
          <p>In words: keep part of your old step, add the new gradient, and move.</p>
        </MathReveal>

        <QuickCheck
          question="A weight gets the gradient +1, −1, +1, −1 … in a zigzag. With momentum (β = 0.9), what happens to the velocity?"
          options={[
            {
              label: 'It stays small, because the pushes cancel.',
              correct: true,
              feedback: 'Yes. Each push undoes part of the last one, so the zigzag is damped.',
            },
            {
              label: 'It grows to 10 times the gradient.',
              feedback: 'That happens for a steady gradient that keeps the same sign, not for one that flips.',
            },
            {
              label: 'It becomes exactly zero after one step.',
              feedback: 'It shrinks but does not vanish: the old velocity is only partly cancelled.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="rmsprop" title="RMSProp: a step size for each weight">
        <p>
          In the valley, the gradient is huge across the walls and tiny along
          the floor. One learning rate cannot suit both. What if each weight had
          its own step size?
        </p>
        <p>
          <KeyTerm id="rmsprop">RMSProp</KeyTerm> keeps a running average of how
          big each weight&apos;s gradients have been lately. It then divides
          that weight&apos;s step by it. A weight with big gradients (the steep
          direction) gets a small step. A weight with small gradients (the flat
          direction) gets a big step. Each weight moves about the same distance
          per step, whatever the slope.
        </p>
        <p>
          In the race, RMSProp moves along the valley floor about as fast as it
          moves across it. Its steps keep a fixed size, so near the minimum it
          jitters in small hops. It does not build speed, so it still stops in
          the pothole. Hide the other optimizers in the first playground to see
          it alone.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'v \\leftarrow \\rho\\, v + (1-\\rho)\\, g^2',
              explain:
                'v is the running average of the squared gradient. ρ (rho, often 0.9) sets how fast old values fade. Squaring makes every value positive.',
            },
            {
              tex: 'w \\leftarrow w - \\eta\\,\\frac{g}{\\sqrt{v} + \\varepsilon}',
              explain:
                '√v is the typical gradient size. Dividing by it rescales the step. ε (epsilon, a tiny number such as 10⁻⁸) stops a division by zero.',
            },
            {
              tex: 'g \\approx \\pm\\sqrt{v} \\;\\Rightarrow\\; \\text{step} \\approx \\eta',
              explain:
                'When gradients keep about the same size, every weight moves roughly η per step. Steepness no longer decides the step size.',
            },
          ]}
        >
          <p>In words: take the gradient, then shrink it where it is usually big and boost it where it is usually small.</p>
        </MathReveal>

        <QuickCheck
          question="One weight has had huge gradients lately. Another has had tiny ones. Compared with plain gradient descent, which weight gets a smaller step from RMSProp?"
          options={[
            {
              label: 'The weight with huge gradients.',
              correct: true,
              feedback: 'Yes. Its step is divided by a big running average, so it shrinks. The tiny-gradient weight is divided by a small number, so its step grows.',
            },
            {
              label: 'The weight with tiny gradients.',
              feedback: 'The opposite. Dividing by a small number makes its step bigger, not smaller.',
            },
            {
              label: 'Neither. RMSProp leaves the steps as they are.',
              feedback: 'Plain gradient descent steps by learning rate × gradient. RMSProp divides that by the typical gradient size, which shrinks big steps and boosts small ones.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="adam" title="Adam: momentum plus RMSProp">
        <p>
          The two ideas fix different things. Momentum smooths the{' '}
          <em>direction</em>. RMSProp fixes the <em>size</em> of each
          weight&apos;s step. <KeyTerm id="adam">Adam</KeyTerm> uses both: a
          momentum-style average of the gradient, divided by an RMSProp-style
          average of its square.
        </p>
        <p>
          In the race, Adam reaches the minimum on all three surfaces at its
          suggested rate. Now pick the pothole and lower the learning rate to
          0.25×: even Adam gets stuck. Nothing is magic.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'm \\leftarrow \\beta_1 m + (1-\\beta_1)\\, g \\qquad v \\leftarrow \\beta_2 v + (1-\\beta_2)\\, g^2',
              explain:
                'm is the smoothed gradient (momentum). v is the smoothed squared gradient (RMSProp). The usual settings are β₁ = 0.9 and β₂ = 0.999.',
            },
            {
              tex: '\\hat m = \\frac{m}{1-\\beta_1^{\\,t}} \\qquad \\hat v = \\frac{v}{1-\\beta_2^{\\,t}}',
              explain:
                'm and v start at 0, so the first averages are too small. At step t = 1 with β₁ = 0.9, m = 0.1·g. Dividing by 1 − 0.9 = 0.1 gives back g. This is the bias correction. Its effect fades as t grows.',
            },
            {
              tex: 'w \\leftarrow w - \\eta\\,\\frac{\\hat m}{\\sqrt{\\hat v} + \\varepsilon}',
              explain:
                'The step is the smoothed direction, scaled per weight. In practice η is often about 0.001.',
            },
          ]}
        >
          <p>In words: Adam = a smoothed gradient, divided by its typical size.</p>
        </MathReveal>

        <QuickCheck
          question="Why does Adam divide m and v by 1 − βᵗ?"
          options={[
            {
              label: 'Because m and v start at zero, so early averages are too small.',
              correct: true,
              feedback: 'Yes. The correction makes the first steps the right size, then fades away.',
            },
            {
              label: 'To stop the learning rate from ever changing.',
              feedback: 'It does not touch the learning rate. It repairs the averages m and v.',
            },
            {
              label: 'To make the gradient noisier.',
              feedback: 'It has nothing to do with noise. It only fixes a start-up bias.',
            },
          ]}
        />

        <KeyIdea title="What to use in practice">
          <ul>
            <li>
              <strong>Adam</strong> is the usual first choice. It works well
              with little tuning on many kinds of networks.
            </li>
            <li>
              <strong>SGD with momentum</strong> is still common for image
              models, and some people find it generalizes a little better.
            </li>
            <li>
              <strong>No optimizer fixes a bad learning rate.</strong> Raise the
              slider to 4× and even the smart ones struggle. Tune the learning
              rate first.
            </li>
          </ul>
        </KeyIdea>
      </LessonSection>

      <LessonSection id="caveats" title="Honest caveats">
        <Note>
          <p>
            These surfaces are toys. They have two weights, and a real network
            has millions, so you cannot draw its landscape. The ranking here is
            not a law: it depends on the surface and on the learning rates.
            Each optimizer got a rate chosen by hand for these surfaces, and a
            different choice can change who wins. The{' '}
            <KeyTerm id="divergence">blow-ups</KeyTerm> are real, though, and so
            are the zigzags. Next, in{' '}
            <LessonLink slug="training-deep-networks">
              training deep networks
            </LessonLink>
            , we look at what else makes big networks train well.
          </p>
        </Note>
      </LessonSection>
    </LessonLayout>
  )
}
