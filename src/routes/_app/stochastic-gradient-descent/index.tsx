import { createFileRoute } from '@tanstack/react-router'

import BatchRace from './-components/batch-race'
import SlopeSampler from './-components/slope-sampler'

import {
  Analogy,
  Example,
  KeyIdea,
  KeyTerm,
  LessonLayout,
  LessonLink,
  LessonSection,
  MathReveal,
  Note,
  QuickCheck,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/stochastic-gradient-descent/')({
  head: () => ({ meta: [{ title: 'Stochastic & mini-batch gradient descent — ML Explainer' }] }),
  component: StochasticGradientDescentPage,
})

function StochasticGradientDescentPage() {
  return (
    <LessonLayout
      slug="stochastic-gradient-descent"
      recap={[
        'Explain why one full gradient-descent step gets expensive when there are many examples.',
        'Describe a mini-batch: a few random examples that give a cheap, noisy guess of the slope.',
        'Use the words batch size, epoch and stochastic gradient descent (SGD).',
        'Say what a smaller batch costs: more noise, and often a smaller learning rate.',
      ]}
    >
      <LessonSection id="question" title="A question to start">
        <p>
          In the <LessonLink slug="gradient-descent">last lesson</LessonLink>, every step measured the slope on all 12
          days of the ice-cream cart. That is fine for 12 days. A photo model learns from millions of photos. A chatbot
          reads billions of sentences. If every single step had to look at all of them, training would take years.
        </p>
        <p>
          This lesson shows the trick that makes big models possible: <strong>measure the slope on a small random
          handful of examples, step, and pick a new handful.</strong> The steps get noisy, but they get cheap — and
          cheap wins.
        </p>
        <Analogy title="Tasting the soup">
          <p>
            A cook does not drink the whole pot to check the salt. One spoonful tells them almost the same thing. It is
            not exact — a spoonful can miss the salty corner — but it is quick, and the next spoonful will correct it.
          </p>
        </Analogy>
      </LessonSection>

      <LessonSection id="cost" title="The cost of one honest step">
        <p>
          Our cart kept going. Now there are <strong>300 days</strong> in the notebook, with the same pattern as before.
          To take one gradient-descent step, the computer measures the slope of the loss for every day, then averages
          those 300 slopes. That average is the{' '}
          <KeyTerm id="gradient">gradient</KeyTerm> it steps against.
        </p>
        <Example title="Counting the work">
          <p>
            With a learning rate of 0.01, this model needs about <strong>160 full steps</strong> to get within 5% of
            the best line. Each step reads all 300 days, so that is 160 × 300 = <strong>48,000</strong> slope
            calculations. With a million examples it would be 160 million — and real models need many thousands of
            steps, not 160.
          </p>
        </Example>
        <p>
          Here is the key question: do we really need all 300 days to know which way is downhill? Or would 10 random
          days give a good enough guess?
        </p>
      </LessonSection>

      <LessonSection id="sample" title="Guess the slope from a few days">
        <p>
          Below, the model is stuck at a bad spot (w = 2, b = 60). Using all 300 days, the slope for knob w is about
          −166: negative, so w should go up. Now guess that slope from a random{' '}
          <KeyTerm id="mini-batch">mini-batch</KeyTerm> of days instead. The number of days in each batch is the{' '}
          <KeyTerm id="batch-size">batch size</KeyTerm>.
        </p>

        <SlopeSampler />

        <p>Two things stand out:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>On average, the guesses are right.</strong> Draw enough batches and their average lands near −166,
            whatever the batch size. A random batch is a fair sample of the days.
          </li>
          <li>
            <strong>Small batches are noisy.</strong> One day on its own can say almost anything. With a batch size of
            1, about 4 in 10 guesses even point the wrong way. With 100 days, every guess points the right way, and the
            spread is more than 10 times narrower.
          </li>
        </ul>
        <MathReveal
          steps={[
            {
              tex: '\\frac{\\partial L}{\\partial w} = \\frac{1}{n} \\sum_{i=1}^{n} 2\\,(\\hat{y}_i - y_i)\\,(t_i - 20)',
              explain:
                'The full slope is an average over all n days. Each day adds its own slope: its miss times how far its temperature is from 20 °C.',
            },
            {
              tex: 'g_B = \\frac{1}{|B|} \\sum_{i \\in B} 2\\,(\\hat{y}_i - y_i)\\,(t_i - 20)',
              explain:
                'A mini-batch B uses the same formula, but averages only the days in the batch. |B| is the batch size.',
            },
            {
              tex: '\\text{spread of } g_B \\;\\approx\\; \\frac{\\text{spread of one day}}{\\sqrt{|B|}}',
              explain:
                'Averaging more days cancels more of the noise, but slowly: 4 times as many days halve the spread. (Batches close to the whole dataset are a little less noisy than this rule says.)',
            },
          ]}
        >
          <p>
            In symbols: the full slope is an average over every day. A mini-batch takes the same average over a few
            random days. Bigger batches give guesses that wobble less.
          </p>
        </MathReveal>
        <QuickCheck
          question="A batch of 5 days gives a slope guess of −90. The true slope, from all the days, is −166. What does that tell you?"
          options={[
            {
              label: 'The batch is useless: the number is wrong.',
              feedback:
                'It is not exact, but it points the right way (negative, so turn w up). A step from it still goes downhill.',
            },
            {
              label: 'It is a noisy but useful guess: it points the right way.',
              correct: true,
              feedback:
                'Yes. Single guesses wobble around the true slope. Each step is a little off, but on average the steps go the right way.',
            },
            {
              label: 'The true slope must be wrong.',
              feedback: 'The true slope uses every day, so it is exact. The batch only sees 5 of them.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="race" title="Noisy steps, fast progress">
        <p>
          Now train with it. Each step: draw a batch, measure its slope, step against it, draw the next batch. When
          every day has been used once, shuffle and start again. One full pass over the data is called an{' '}
          <KeyTerm id="epoch">epoch</KeyTerm>.
        </p>
        <p>
          The fair way to compare batch sizes is by <em>work</em>, not by steps. So every run below gets the same budget:
          read 6,000 examples (20 epochs). Small batches take many cheap steps. The full batch takes 20 expensive ones.
        </p>

        <BatchRace />

        <p>
          With the default learning rate of 0.01, batches of 10 get within 5% of the best line after about 1,600
          examples. The full batch is still far away when the budget runs out: it has only taken 20 steps. A batch
          size of 1 rushes toward the bottom but keeps bouncing around it, because every single day pulls the line its
          own way.
        </p>
        <p>The names you will see for these choices:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Batch gradient descent:</strong> every step uses all the examples. Smooth, exact, slow.
          </li>
          <li>
            <KeyTerm id="sgd">
              <strong>Stochastic gradient descent (SGD)</strong>
            </KeyTerm>
            : every step uses one random example. “Stochastic” means “random”.
          </li>
          <li>
            <strong>Mini-batch gradient descent:</strong> every step uses a small random batch, often 32 to 512
            examples. This is what nearly everyone uses — and people usually call it SGD too.
          </li>
        </ul>
        <QuickCheck
          question="You have 50,000 examples and a batch size of 100. How many steps are in one epoch?"
          options={[
            {
              label: '100',
              feedback: '100 is the number of examples in each step. Divide the dataset size by it.',
            },
            {
              label: '500',
              correct: true,
              feedback: 'Yes. 50,000 ÷ 100 = 500 batches, so 500 steps read every example once.',
            },
            {
              label: '50,000',
              feedback: 'That would be a batch size of 1. With 100 examples per step, you need fewer steps.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="choosing" title="Choosing a batch size">
        <p>There is no single best batch size. Each choice trades something:</p>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Smaller batches</strong> take cheap steps and start improving at once. But their steps are noisy,
            so they need a smaller <KeyTerm id="learning-rate">learning rate</KeyTerm>. In the widget, a batch size of
            1 blows up at rates that are fine for batches of 10.
          </li>
          <li>
            <strong>Bigger batches</strong> give steadier steps. Computer chips called GPUs can also process a whole
            batch at the same time, so a batch of 256 often takes about as long as a batch of 32.
          </li>
          <li>
            <strong>Noise never fully goes away</strong> with a fixed learning rate: the model keeps jiggling near the
            bottom. So many training recipes shrink the learning rate over time, to let it settle.
          </li>
        </ul>
        <KeyIdea title="Noise is not only a cost">
          <p>
            On a bumpy loss, the jiggle from small batches can shake the model out of a shallow{' '}
            <KeyTerm id="local-minimum">local minimum</KeyTerm> that full-batch descent would get stuck in. Many
            researchers think this is one reason mini-batch training works so well for big models.
          </p>
        </KeyIdea>
        <Note title="An honest simplification">
          <p>
            Real training also adds tricks on top of mini-batches, such as momentum, which smooths the noisy steps.
            Those come later on this site. The core loop stays the one you just ran: sample, measure the slope, step.
          </p>
        </Note>
        <QuickCheck
          question="Training with a batch size of 1 keeps blowing up, but a batch size of 32 works. What is the simplest fix if you must keep batch size 1?"
          options={[
            {
              label: 'Use a smaller learning rate.',
              correct: true,
              feedback: 'Yes. Single examples give wild slopes, so each step must be scaled down to stay stable.',
            },
            {
              label: 'Use a bigger learning rate, to get to the bottom before it blows up.',
              feedback: 'Bigger steps make the noisy jumps even bigger, so it blows up sooner.',
            },
            {
              label: 'Run more epochs.',
              feedback: 'More epochs only mean more of the same unstable steps. The step size is the problem.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
