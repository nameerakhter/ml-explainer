import { createFileRoute } from '@tanstack/react-router'

import { ForwardNoising } from './-components/forward-noising'
import { ReverseDenoising } from './-components/reverse-denoising'
import { ScheduleChart } from './-components/schedule-chart'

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
import { runDevChecks } from '@/lib/ml/dev-checks'
import { noiseGradientError } from '@/lib/ml/diffusion'

if (import.meta.env.DEV) {
  runDevChecks('diffusion-models', {
    'noise guess matches the gradient of the log density': noiseGradientError,
  })
}

export const Route = createFileRoute('/_app/diffusion-models/')({
  head: () => ({
    meta: [{ title: 'Diffusion models — ML Explainer' }],
  }),
  component: DiffusionModelsPage,
})

function DiffusionModelsPage() {
  return (
    <LessonLayout
      slug="diffusion-models"
      recap={[
        'Say how a diffusion model creates: it starts from random noise and removes noise in many small steps.',
        'Explain the forward process: a fixed recipe that adds Gaussian noise until the data is a shapeless blob.',
        'Read a noise schedule: β is the noise added at one step, ᾱ is the share of the original left.',
        'Explain what the network learns: to guess the noise inside a noisy example.',
        'Say why generating takes many steps, and why new noise gives a new result.',
      ]}
    >
      <LessonSection id="idea" title="A picture from nothing but static">
        <p>
          You type “a fox in the snow” and a program draws a picture that never
          existed. How? Many image generators use a{' '}
          <KeyTerm id="diffusion-model">diffusion model</KeyTerm>. It starts
          with random speckles, like TV static, and cleans them up a little at a
          time until a picture appears.
        </p>
        <Analogy>
          <p>
            Put a drop of ink in a glass of water. It spreads until the water is
            evenly grey. Spreading is easy and needs no skill. Gathering the ink
            back into the drop is the hard part. A diffusion model learns that
            backwards direction.
          </p>
        </Analogy>
        <p>
          One example carries us through this lesson. Imagine tiny pictures with
          only 2 pixels. Each picture is then 2 numbers, so you can draw it as a
          dot: pixel 1 goes across, pixel 2 goes up. The “good” pictures are not
          just anywhere. They form a shape, such as two curved moons or a spiral.
          Making a new picture means making a new dot that lands on the shape.
        </p>
        <Note>
          <p>
            A real colour picture of 512 × 512 pixels has 512 × 512 × 3 =
            786,432 numbers. It is one dot in a space with that many directions.
            The idea is the same, but you cannot draw it.
          </p>
        </Note>
      </LessonSection>

      <LessonSection id="forward" title="Forward: destroy the picture">
        <p>
          First we need practice material. Take a real picture and damage it a
          little: nudge each pixel by a random amount. Do it again, and again.
          This is the <KeyTerm id="forward-process">forward process</KeyTerm>.
          The nudges are <KeyTerm id="gaussian-noise">Gaussian noise</KeyTerm>.
          Each step also shrinks the values a tiny bit towards zero, so the
          numbers never grow out of control.
        </p>

        <ForwardNoising />

        <p>
          At the end, every shape looks the same: a round blob around zero. That
          is useful. We know how to make such a blob with a random number
          generator, so we always have a place to start from.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'x_t = \\sqrt{1-\\beta_t}\\; x_{t-1} + \\sqrt{\\beta_t}\\; \\epsilon_t',
              explain: (
                <>
                  <Tex>x_t</Tex> is the picture after step <Tex>t</Tex>.{' '}
                  <Tex>{'\\beta_t'}</Tex> (beta) is a small number: the amount of noise at this step.{' '}
                  <Tex>{'\\epsilon_t'}</Tex> (epsilon) is fresh Gaussian noise with average 0 and variance 1.
                </>
              ),
            },
            {
              tex: '\\alpha_t = 1-\\beta_t \\qquad \\bar\\alpha_t = \\alpha_1 \\times \\alpha_2 \\times \\dots \\times \\alpha_t',
              explain:
                'Multiply together what each step keeps. The result, “alpha bar”, says how much of the original is left after t steps.',
            },
            {
              tex: 'x_t = \\sqrt{\\bar\\alpha_t}\\; x_0 + \\sqrt{1-\\bar\\alpha_t}\\; \\epsilon',
              explain: (
                <>
                  Many small Gaussian nudges add up to one Gaussian nudge. So you can jump from the clean picture{' '}
                  <Tex>x_0</Tex> straight to any step, with a single noise <Tex>{'\\epsilon'}</Tex>.
                </>
              ),
            },
          ]}
        >
          <p>In words: keep most of the old picture, add a pinch of fresh noise, repeat.</p>
        </MathReveal>

        <QuickCheck
          question="What does the model learn during the forward process?"
          options={[
            {
              label: 'How to add noise in the best way.',
              feedback: 'The noise recipe is chosen by people before training. It has nothing to learn.',
            },
            {
              label: 'Nothing. The forward process is a fixed recipe.',
              correct: true,
              feedback: 'Yes. It only makes noisy examples. All the learning is about undoing it.',
            },
            {
              label: 'The shape of the data.',
              feedback: 'The shape is learned by the network that reverses the process, not by adding noise.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="schedule" title="How much noise per step?">
        <p>
          The list of β values is the{' '}
          <KeyTerm id="noise-schedule">noise schedule</KeyTerm>. Too little noise
          and the end still looks like a picture. Too much at once and a single
          step is too hard to undo. A common choice starts with tiny steps and
          grows them.
        </p>
        <p>
          We use 100 steps. Many real models train with 1,000, with smaller β at
          each step.
        </p>

        <ScheduleChart />

        <MathReveal
          steps={[
            {
              tex: '\\text{linear:}\\quad \\beta_t = \\beta_1 + (\\beta_T - \\beta_1)\\,\\frac{t-1}{T-1}',
              explain:
                'β rises in a straight line from the first value (0.001 here) to the last (0.2 here), over T = 100 steps.',
            },
            {
              tex: '\\bar\\alpha_t = \\prod_{s=1}^{t} (1-\\beta_s)',
              explain: (
                <>
                  <Tex>{'\\prod'}</Tex> means “multiply all of these”. Each factor is below 1, so{' '}
                  <Tex>{'\\bar\\alpha'}</Tex> only goes down.
                </>
              ),
            },
            {
              tex: '\\text{cosine:}\\quad \\bar\\alpha_t = \\frac{f(t)}{f(0)},\\quad f(t) = \\cos^2\\!\\left(\\frac{t/T + 0.008}{1.008}\\cdot\\frac{\\pi}{2}\\right)',
              explain:
                'The cosine schedule picks ᾱ first and works out β from it. It destroys the picture more gently in the middle steps.',
            },
          ]}
        >
          <p>In words: ᾱ is what survives after all the steps so far, multiplied together.</p>
        </MathReveal>

        <QuickCheck
          question="Why must ᾱ be close to 0 at the last step?"
          options={[
            {
              label: 'So that the end looks like pure noise, which is where generating starts.',
              correct: true,
              feedback: 'Yes. To create, you begin with random noise. Training must end in the same kind of noise.',
            },
            {
              label: 'So that training is faster.',
              feedback: 'It does not speed up training. It makes the end of the forward process match the start of generating.',
            },
            {
              label: 'So that the model forgets the training data.',
              feedback: 'ᾱ describes one noisy example. It says nothing about what the network remembers.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="reverse" title="Reverse: build a picture from noise">
        <p>
          Now run time backwards. Start with a fresh blob of random dots. At each
          step, ask a <em>denoiser</em>: “Which part of this dot is noise?” Then
          remove a little of it. This is{' '}
          <KeyTerm id="denoising">denoising</KeyTerm>, and doing it step by step
          is the <KeyTerm id="reverse-process">reverse process</KeyTerm>.
        </p>
        <Note title="This is a toy">
          <p>
            A real diffusion model uses a large trained neural network as its
            denoiser. Here nothing is trained. We wrote down the shape as 80 small
            round clouds, so the best possible guess can be calculated exactly.
            It plays the part of a perfectly trained network. The reverse steps
            are the real ones.
          </p>
        </Note>

        <ReverseDenoising />

        <p>
          With the arrows on, look at the first step. The dot could have come from
          anywhere on the shape, so the best guess is the average of all of it:
          the middle. Later, less noise leaves fewer possibilities, and each
          guess becomes specific. That is why one big jump would give a blurry
          average, and many small steps give a sharp result.
        </p>
        <p>
          The starting noise decides the result. New noise gives new dots. The
          method with fresh noise is called DDPM. The method without it, DDIM,
          gives the same result every time from the same start, and real systems
          often use it to take fewer, bigger steps.
        </p>

        <MathReveal
          steps={[
            {
              tex: '\\hat x_0 = \\frac{x_t - \\sqrt{1-\\bar\\alpha_t}\\;\\hat\\epsilon}{\\sqrt{\\bar\\alpha_t}}',
              explain: (
                <>
                  <Tex>{'\\hat\\epsilon'}</Tex> is the guessed noise. Remove it and undo the shrinking to get the
                  guessed clean picture (where the arrows point).
                </>
              ),
            },
            {
              tex: 'x_{t-1} = \\frac{1}{\\sqrt{\\alpha_t}}\\left(x_t - \\frac{\\beta_t}{\\sqrt{1-\\bar\\alpha_t}}\\,\\hat\\epsilon\\right) + \\sigma_t z',
              explain: (
                <>
                  DDPM: remove only a small share of the noise, then add fresh noise <Tex>z</Tex> of size{' '}
                  <Tex>{'\\sigma_t = \\sqrt{\\beta_t (1-\\bar\\alpha_{t-1})/(1-\\bar\\alpha_t)}'}</Tex>. At the last
                  step <Tex>{'\\sigma_1 = 0'}</Tex>.
                </>
              ),
            },
            {
              tex: 'x_{t-1} = \\sqrt{\\bar\\alpha_{t-1}}\\;\\hat x_0 + \\sqrt{1-\\bar\\alpha_{t-1}}\\;\\hat\\epsilon',
              explain: 'DDIM: re-mix the guessed picture and the guessed noise at the lower noise level. No new randomness.',
            },
            {
              tex: '\\hat\\epsilon = -\\sqrt{1-\\bar\\alpha_t}\\;\\nabla_x \\log p_t(x_t)',
              explain:
                'Optional detail: the best noise guess points against the direction in which noisy data becomes more likely. That direction is called the score. Our toy computes it exactly.',
            },
          ]}
        >
          <p>In words: guess the noise, take away a small part of it, and repeat.</p>
        </MathReveal>

        <QuickCheck
          question="Why does the denoiser work in many small steps instead of one?"
          options={[
            {
              label: 'From pure noise, the best single guess is an average of all pictures, which is blurry.',
              correct: true,
              feedback: 'Yes. Each small step commits a little more, and the next guess can be more specific.',
            },
            {
              label: 'A computer cannot subtract that much noise at once.',
              feedback: 'The subtraction is easy. The problem is that the guess is too vague at the start.',
            },
            {
              label: 'Each step looks up a different training picture.',
              feedback: 'The model does not look up pictures while generating. It only guesses noise from the current input.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="training" title="How the network learns to guess noise">
        <p>
          Training is a guessing game with known answers, because you added the
          noise yourself:
        </p>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Take a real picture from the training set.</li>
          <li>Pick a random step <Tex>t</Tex>.</li>
          <li>Add the matching amount of noise, in one jump.</li>
          <li>Show the noisy picture and <Tex>t</Tex> to the network. It guesses the noise.</li>
          <li>
            Measure the miss with a <LessonLink slug="loss-functions">loss</LessonLink>, and nudge the
            weights with <LessonLink slug="gradient-descent">gradient descent</LessonLink>.
          </li>
        </ol>
        <p>
          The network is a{' '}
          <LessonLink slug="multilayer-perceptron">stack of layers</LessonLink>{' '}
          trained by <LessonLink slug="backpropagation">backpropagation</LessonLink>.
          For pictures it has a special design, but the training loop is the one
          above.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'x_t = \\sqrt{\\bar\\alpha_t}\\, x_0 + \\sqrt{1-\\bar\\alpha_t}\\, \\epsilon',
              explain: 'Make the noisy example. You know ε, so you know the right answer.',
            },
            {
              tex: '\\text{loss} = \\text{average of } \\big(\\epsilon - \\epsilon_\\theta(x_t, t)\\big)^2',
              explain: (
                <>
                  <Tex>{'\\epsilon_\\theta'}</Tex> is the network’s guess, and <Tex>{'\\theta'}</Tex> stands for
                  all its weights. This is mean squared error between the true and the guessed noise.
                </>
              ),
            },
          ]}
        >
          <p>In words: the loss is how far the guessed noise is from the noise you really added.</p>
        </MathReveal>

        <KeyIdea>
          <p>
            A hard task, “draw a new picture”, becomes many easy ones: “find the
            noise in this picture”.
          </p>
        </KeyIdea>

        <QuickCheck
          question="Where does the right answer for training come from?"
          options={[
            {
              label: 'People label every noisy picture.',
              feedback: 'No labelling is needed. That is a large part of the appeal.',
            },
            {
              label: 'We added the noise ourselves, so we already know it.',
              correct: true,
              feedback: 'Yes. Every clean picture gives endless training examples: any step, any noise.',
            },
            {
              label: 'A second network decides what the noise was.',
              feedback: 'There is only one network here. The true noise comes from the random number generator.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="real" title="From dots to real pictures">
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Words steer the result.</strong> A text prompt is turned into
            numbers and given to the denoiser at every step, so it prefers noise
            guesses that lead to a matching picture.
          </li>
          <li>
            <strong>Smaller space, less work.</strong> Some systems, such as
            Stable Diffusion, first compress pictures with an{' '}
            <LessonLink slug="autoencoders">autoencoder</LessonLink>. Diffusion
            runs on the small code (for example 64 × 64 × 4 numbers for a 512 ×
            512 picture), then the decoder turns it back into pixels.
          </li>
          <li>
            <strong>The same idea works beyond pictures:</strong> sound, video and
            the shapes of molecules.
          </li>
        </ul>
        <Note>
          <p>
            A diffusion model learns from its training data. It can repeat that
            data’s biases, and it can sometimes reproduce a training picture
            almost exactly.
          </p>
        </Note>

        <QuickCheck
          question="You run a generator twice with the same prompt and get two different pictures. What is the usual reason?"
          options={[
            {
              label: 'The weights changed between the two runs.',
              feedback: 'Weights stay fixed while generating. They change only during training.',
            },
            {
              label: 'Each run started from different random noise.',
              correct: true,
              feedback: 'Yes. Fix the random seed and the settings, and you usually get the same picture again.',
            },
            {
              label: 'The prompt is ignored.',
              feedback: 'The prompt steers both pictures. Many different pictures can match the same words.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
