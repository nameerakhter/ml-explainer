import { createFileRoute } from '@tanstack/react-router'

import TrainingLab from './-components/training-lab'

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
import { labGradientError, labSanityError } from '@/lib/ml/training-lab'

if (import.meta.env.DEV) {
  runDevChecks('training-deep-networks', {
    'gradient check, batch norm + dropout (tanh)': () => labGradientError('tanh'),
    'gradient check, batch norm + dropout (relu)': () => labGradientError('relu'),
    'lab sanity (tiny stalls, good trains, batch norm rescues, split is separate, runs repeat)': labSanityError,
  })
}

export const Route = createFileRoute('/_app/training-deep-networks/')({
  head: () => ({
    meta: [{ title: 'Initialization, batch norm & dropout — ML Explainer' }],
  }),
  component: TrainingDeepNetworksPage,
})

function TrainingDeepNetworksPage() {
  return (
    <LessonLayout
      slug="training-deep-networks"
      recap={[
        'Explain why weights that start too small make the learning signal vanish, and why weights that start too large make it explode.',
        'Say what batch normalization does to a layer, and why it makes a deep network easier to train.',
        'Describe dropout, why it is switched off at test time, and what it does to the gap between training and test loss.',
        'Read a training curve and a test curve together, and tell a stalled network from an overfit one.',
        'Remember that these are habits that usually help, not guarantees.',
      ]}
    >
      <LessonSection id="hook" title="Deeper is not automatically easier">
        <p>
          In the <LessonLink slug="multilayer-perceptron">multilayer perceptron</LessonLink> lesson,
          stacking layers gave a network the power to draw curved boundaries. Then{' '}
          <LessonLink slug="backpropagation">backpropagation</LessonLink> showed how the learning
          signal travels back through every layer, and{' '}
          <LessonLink slug="optimizers">optimizers</LessonLink> showed how to turn that signal into
          steps.
        </p>
        <p>
          More layers also make training fragile. The signal passes through many layers on the way
          forward and again on the way back. Small mistakes in size add up at every layer. This
          lesson covers three habits that keep a deep network trainable: the size of the{' '}
          <KeyTerm id="weight-initialization">starting weights</KeyTerm>,{' '}
          <KeyTerm id="batch-normalization">batch normalization</KeyTerm> and{' '}
          <KeyTerm id="dropout">dropout</KeyTerm>.
        </p>
        <h3>The running example</h3>
        <p>
          A network with three <KeyTerm id="hidden-layer">hidden layers</KeyTerm> of 8 neurons
          learns two interleaved spirals. It learns from 60 <strong>training points</strong>. It is
          judged on 60 different <strong>test points</strong> it never trains on (the{' '}
          <LessonLink slug="train-test-split">train-test split</LessonLink>). Training uses{' '}
          <KeyTerm id="momentum">momentum</KeyTerm> from the optimizers lesson, with the same
          learning rate every time. The only things that change are the knobs in this lesson.
        </p>
        <p>
          The loss charts use a log scale: each gridline is 10 times smaller than the one above.
          That way a loss of 0.69 and a loss of 0.001 are both easy to read.
        </p>
      </LessonSection>

      <LessonSection id="init" title="Starting weights matter">
        <p>
          Before training, the weights are random numbers. How big should they be? A layer multiplies
          its inputs by its weights. Three hidden layers plus the output layer mean four of these
          multiplications in a row.
        </p>
        <ul>
          <li>
            <strong>Too small.</strong> Each layer shrinks the signal. By the last layer almost
            nothing is left. Backpropagation sends the learning signal back through the same
            weights, so it shrinks too. These are{' '}
            <KeyTerm id="vanishing-gradients">vanishing gradients</KeyTerm>: the first layers barely
            learn.
          </li>
          <li>
            <strong>Too large.</strong> Each layer makes the signal bigger. The first loss is huge
            and the gradients are huge. These are{' '}
            <KeyTerm id="exploding-gradients">exploding gradients</KeyTerm>, and the steps throw
            the weights around.
          </li>
          <li>
            <strong>Good.</strong> The signal keeps about the same size in every layer. A common
            rule makes the weights smaller when a layer has more inputs. The lab calls the result{' '}
            <em>Good</em>; <em>Tiny</em> multiplies it by 0.1 and <em>Large</em> by 4.
          </li>
        </ul>

        <TrainingLab
          title="Pick the size of the starting weights"
          description="Press Play, then switch between Tiny, Good and Large. Switching starts a new run and keeps the old curve faded."
          controls={{ init: true }}
          showLayerStats
          showDiagram
          goals={(info) => [
            {
              id: 'stall',
              label: 'Choose Tiny and train for 100 steps. The loss stays stuck at 0.69.',
              done: info.settings.init === 'tiny' && info.step >= 100 && info.trainLoss > 0.68,
            },
            {
              id: 'fix',
              label: 'After a stalled run, choose Good and train until the loss is under 0.1.',
              done: info.ghost !== null && info.settings.init === 'good' && info.trainLoss < 0.1,
            },
            {
              id: 'large',
              label: 'Choose Large and train for 500 steps. See how far it gets.',
              done: info.settings.init === 'large' && info.step >= 500 && info.trainLoss > 0.2,
            },
          ]}
        />

        <p>
          With tiny weights, look at the bars. The gradient bars are far shorter than with good
          weights, and the neuron outputs shrink from layer to layer (the dashed outlines show the
          size before the first step). The loss does not move from 0.69, which is the loss of
          guessing 50/50. With large weights the first loss is above 7, the gradients are huge, and
          many neurons end up switched off for good (see{' '}
          <KeyTerm id="dead-neuron">dead neurons</KeyTerm>), so the loss stalls well above zero.
        </p>

        <QuickCheck
          question="With tiny starting weights, the loss stays at 0.69 for hundreds of steps. What is the best explanation?"
          options={[
            {
              label: 'The data has no pattern to learn.',
              feedback: 'The same data trains fine with a good start. The pattern is there.',
            },
            {
              label: 'The gradients are so small that the weights hardly change.',
              correct: true,
              feedback:
                'Yes. The signal shrinks at every layer on the way forward and on the way back, so each step is almost zero.',
            },
            {
              label: 'The learning rate is too big, so the steps overshoot.',
              feedback:
                'Overshooting makes the loss jump, not sit still. Here the steps are almost zero.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="batch-norm" title="Batch normalization">
        <p>
          A good start is not enough. While training, the weights of early layers change, so the
          numbers that reach later layers keep changing size too. Each layer is aiming at a moving
          target.
        </p>
        <p>
          <KeyTerm id="batch-normalization">Batch normalization</KeyTerm> fixes the size by force.
          For every neuron, it looks at the values across the current batch (here, all 60 training
          points). It subtracts their average and divides by their spread, so they have mean 0 and
          spread 1. Then it applies a scale and a shift that the network learns, so it can undo the
          change if that helps. It sits between a neuron&apos;s weighted sum and its activation.
        </p>

        <MathReveal
          steps={[
            {
              tex: '\\mu = \\frac{1}{m}\\sum_{i=1}^{m} z_i \\qquad \\sigma^2 = \\frac{1}{m}\\sum_{i=1}^{m} (z_i - \\mu)^2',
              explain: (
                <>
                  <Tex>z_i</Tex> is one neuron&apos;s weighted sum for example <Tex>i</Tex>, and{' '}
                  <Tex>m</Tex> is the batch size. <Tex>{'\\mu'}</Tex> is the average over the batch and{' '}
                  <Tex>{'\\sigma^2'}</Tex> is the variance (the squared spread).
                </>
              ),
            },
            {
              tex: '\\hat{z}_i = \\frac{z_i - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}}',
              explain: (
                <>
                  Subtract the average, divide by the spread. <Tex>{'\\epsilon'}</Tex> is a tiny
                  number that avoids dividing by zero. Now <Tex>{'\\hat{z}'}</Tex> has mean 0 and spread 1.
                </>
              ),
            },
            {
              tex: 'y_i = \\gamma\\,\\hat{z}_i + \\beta',
              explain: (
                <>
                  <Tex>{'\\gamma'}</Tex> (scale) and <Tex>{'\\beta'}</Tex> (shift) are learned like weights.
                  They start at 1 and 0. The activation function receives <Tex>y</Tex>.
                </>
              ),
            },
            {
              tex: '\\mu_{\\text{run}} \\leftarrow 0.9\\,\\mu_{\\text{run}} + 0.1\\,\\mu \\qquad \\sigma^2_{\\text{run}} \\leftarrow 0.9\\,\\sigma^2_{\\text{run}} + 0.1\\,\\sigma^2',
              explain:
                'While training, the network keeps running averages of the batch statistics. At test time it uses these instead of a batch, so one test point is treated the same way whatever else is tested with it.',
            },
          ]}
        >
          <p>
            In words: for each neuron, rescale its values over the batch to a standard size, then
            let the network stretch and shift them.
          </p>
        </MathReveal>

        <TrainingLab
          title="Rescue a bad start with batch normalization"
          description="The weights start Large. Press Play, then tick Batch normalization and play again. Try Tiny too."
          initial={{ init: 'large' }}
          controls={{ init: true, batchNorm: true }}
          showLayerStats
          goals={(info) => [
            {
              id: 'bn-on',
              label: 'Tick batch normalization on the Large start. The loss drops under 0.05.',
              done: info.settings.batchNorm && info.settings.init === 'large' && info.trainLoss < 0.05,
            },
            {
              id: 'bn-tiny',
              label: 'Keep batch normalization on and choose Tiny. The loss still falls under 0.3.',
              done: info.settings.batchNorm && info.settings.init === 'tiny' && info.trainLoss < 0.3,
            },
          ]}
        />

        <p>
          Look at the neuron-output bars. With batch normalization on, every hidden layer has outputs
          of about the same size (near 0.7), whatever the start. The gradients are also healthy in
          every layer, so the network trains even from the starts that failed.
        </p>

        <QuickCheck
          question="At test time the network predicts one point at a time. Which mean and spread does batch normalization use?"
          options={[
            {
              label: 'The mean and spread of that single point.',
              feedback: 'One point has no spread: the result would be 0 divided by 0.',
            },
            {
              label: 'The running averages it collected during training.',
              correct: true,
              feedback:
                'Yes. They stand in for the batch, so a prediction does not depend on which other points are tested with it.',
            },
            {
              label: 'Zero mean and spread 1, always.',
              feedback:
                'Those are the target values after normalizing, not the statistics used to compute them.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="dropout" title="Dropout and overfitting">
        <p>
          Now look at a different problem. A deep network can fit its 60 training points perfectly
          and still do badly on new points. That is{' '}
          <KeyTerm id="overfitting">overfitting</KeyTerm>, covered in the{' '}
          <LessonLink slug="overfitting">overfitting lesson</LessonLink>. This lab draws the loss on
          the test points as a dashed line. The distance between the dashed and solid lines is the{' '}
          <KeyTerm id="generalization-gap">generalization gap</KeyTerm>.
        </p>
        <p>
          <KeyTerm id="dropout">Dropout</KeyTerm> fights it. At every training step, each hidden
          neuron is switched off with probability <Tex>p</Tex> (the dropout rate). The network
          cannot lean on any single neuron, so it cannot memorize with a few of them. Each step trains a
          slightly different smaller network.
        </p>

        <TrainingLab
          title="Overfit it, then drop neurons"
          description="Train without dropout and watch the dashed test line rise. Then tick Dropout and train again."
          controls={{ dropout: true }}
          showTest
          goals={(info) => [
            {
              id: 'overfit',
              label: 'Without dropout, reach a training loss under 0.05 while the test loss is more than 0.5 higher.',
              done: !info.settings.dropoutOn && info.trainLoss < 0.05 && info.gap > 0.5,
            },
            {
              id: 'narrow',
              label: 'Tick Dropout and train for 800 steps. The gap stays under 0.6.',
              done: info.settings.dropoutOn && info.step >= 800 && info.gap < 0.6,
            },
            {
              id: 'cost',
              label: 'Set the dropout rate to 50% or more. The training loss stays above 0.4.',
              done: info.settings.dropoutOn && info.settings.dropoutRate >= 0.5 && info.step >= 300 && info.trainLoss > 0.4,
            },
          ]}
        />

        <p>
          Without dropout, the training loss falls to almost zero while the test loss rises. With
          dropout the gap is much smaller, and the test loss is lower. The price is a higher
          training loss and slower training. A bigger rate narrows the gap more, and costs more.
        </p>

        <Note title="Dropout is off at test time">
          <p>
            Dropping neurons only happens while training. At test time every neuron is on, so the
            numbers would be too big. The fix, called inverted dropout, is to multiply the neurons
            that stay on by <Tex>{'1/(1-p)'}</Tex> during training. Then the average size is the same
            in both modes, and nothing needs rescaling at test time.
          </p>
        </Note>

        <QuickCheck
          question="A network trained with 30% dropout is used to make predictions. What happens to the dropout?"
          options={[
            {
              label: 'It stays on, so predictions are a little random.',
              feedback: 'Predictions should not change from one call to the next, so dropout is not used here.',
            },
            {
              label: 'It is switched off: every neuron is used.',
              correct: true,
              feedback:
                'Yes. Training scaled the surviving neurons up by 1/(1 − p), so the sizes already match.',
            },
            {
              label: 'It switches off 30% of the test points.',
              feedback: 'Dropout switches off neurons, never data points.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="together" title="Putting it together">
        <p>
          Here is the full lab with all three knobs. Switch them one at a time, press Play after
          each change, and compare with the faded run behind.
        </p>

        <TrainingLab
          title="All three knobs"
          description="Mix starting weights, batch normalization and dropout. Watch the training loss, the test loss and the layer bars."
          controls={{ init: true, batchNorm: true, dropout: true }}
          showTest
          showLayerStats
          goals={(info) => [
            {
              id: 'best',
              label: 'Finish 800 steps with a test loss under 0.6.',
              done: info.step >= 800 && info.testLoss < 0.6,
            },
            {
              id: 'both',
              label: 'Use batch normalization and dropout together, and keep the gap under 0.5.',
              done: info.settings.batchNorm && info.settings.dropoutOn && info.step >= 600 && info.gap < 0.5,
            },
          ]}
        />

        <KeyIdea title="A recipe that usually works">
          <ol>
            <li>
              <strong>Start with a sensible initialization.</strong> Scale the weights to the layer
              width. Most libraries do this for you.
            </li>
            <li>
              <strong>Add batch normalization</strong> if a deep network is slow, stalls or reacts
              badly to its settings.
            </li>
            <li>
              <strong>Plot training and test loss.</strong> If the training loss is low and the test
              loss is much higher, add <strong>dropout</strong> (rates of 10% to 50% are common).
            </li>
            <li>
              <strong>Choose an optimizer</strong> such as Adam, and tune its learning rate.
            </li>
          </ol>
        </KeyIdea>
      </LessonSection>

      <LessonSection id="caveats" title="Honest caveats">
        <Note>
          <p>
            This is a toy problem with 120 points, so results change with the random start: press
            New random start and the curves move. The numbers in the lab depend on the
            learning rate and the optimizer, too. We used momentum because it passes the raw
            gradient size on to the step. Adam rescales each weight&apos;s step, which partly hides
            the tiny-weights problem. Dropout lowered the test <em>loss</em> here, but it did not
            always raise the test accuracy. These are habits that usually help deep networks, not
            guarantees.
          </p>
        </Note>
      </LessonSection>
    </LessonLayout>
  )
}
