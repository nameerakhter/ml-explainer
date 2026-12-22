import { createFileRoute } from '@tanstack/react-router'

import BottleneckExplorer from './-components/bottleneck-explorer'
import DenoisingDemo from './-components/denoising-demo'
import LatentExplorer from './-components/latent-explorer'

import {
  Analogy,
  Example,
  KeyTerm,
  LessonLayout,
  LessonSection,
  MathReveal,
  Note,
  QuickCheck,
} from '@/components/lesson'
import { LessonRef } from '@/lib/ml/lesson-ref'

export const Route = createFileRoute('/_app/autoencoders/')({
  head: () => ({
    meta: [{ title: 'Autoencoders & VAEs — ML Explainer' }],
  }),
  component: AutoencodersPage,
})

function AutoencodersPage() {
  return (
    <LessonLayout
      slug="autoencoders"
      recap={[
        'Name the three parts of an autoencoder: encoder, code and decoder.',
        'Explain why a narrow middle forces the network to keep only what matters.',
        'Measure reconstruction error with mean squared error.',
        'Read a map of codes, and say why points between pictures can look blurry.',
        'Train a denoising autoencoder by damaging the input and asking for the clean original.',
        'Say what a variational autoencoder (VAE) adds, and why it can make new examples.',
      ]}
    >
      <LessonSection id="the-question" title="Describe a picture with 4 numbers">
        <p>
          You want to send a small drawing to a friend. The drawing is 8 pixels wide and 8 pixels tall, so it is 64
          numbers: 1 for ink, 0 for paper. But your message may hold only 4 numbers. Can your friend still rebuild
          the drawing?
        </p>
        <Analogy title="A recipe instead of a cake">
          <p>
            You do not mail a cake. You mail a short recipe, and your friend bakes it. That works because you both
            know a lot about baking already. A network can learn the same trick: one half writes short recipes, the
            other half bakes from them.
          </p>
        </Analogy>
        <p>
          A network that learns to copy its input through a narrow middle is called an{' '}
          <KeyTerm id="autoencoder">autoencoder</KeyTerm>. It is built from the layers you met in{' '}
          <LessonRef slug="multilayer-perceptron">Layers &amp; the XOR problem</LessonRef> and trained with{' '}
          <LessonRef slug="backpropagation">backpropagation</LessonRef>. Tricks for training much deeper networks
          have their own lesson, <LessonRef slug="training-deep-networks" />.
        </p>
      </LessonSection>

      <LessonSection id="bottleneck" title="The bottleneck">
        <p>An autoencoder has three parts:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            The <KeyTerm id="encoder">encoder</KeyTerm> turns the 64 pixels into a few numbers.
          </li>
          <li>
            Those few numbers are the <KeyTerm id="latent-code">code</KeyTerm>. The narrow layer that holds them is
            the bottleneck.
          </li>
          <li>
            The <KeyTerm id="decoder">decoder</KeyTerm> turns the code back into 64 pixels.
          </li>
        </ul>
        <p>
          The networks below learned from 12 pictures. Move the slider and watch what survives the trip. An output
          pixel can be any shade between paper (0) and ink (1). Grey means the network is unsure.
        </p>

        <BottleneckExplorer />

        <p>
          With 1 number, the outputs are smudges. With 2 they are still rough. With 4 most pictures are
          recognisable, and with 8 all 12 come back almost perfectly. A narrower middle forces the network to keep
          less.
        </p>
        <p>
          Now look at the heart. Even with 8 numbers it comes back wrong. The network did not learn “how to draw
          anything”. It learned the 12 pictures it saw. Real autoencoders train on many thousands of pictures, so
          they learn patterns that carry over to new ones.
        </p>
        <Note title="Is this real compression?">
          <p>
            Partly. 4 numbers instead of 64 is a short message, but your friend also needs the decoder, which holds
            many more numbers (its weights). It pays off when you send many pictures. It is also lossy: some detail
            does not come back.
          </p>
        </Note>

        <QuickCheck
          question="Why not give the code 64 numbers, the same size as the picture?"
          options={[
            {
              label: 'The network could copy each pixel straight through and learn nothing about the pictures.',
              correct: true,
              feedback:
                'Right. The narrow middle is what forces the network to find patterns shared between pictures.',
            },
            {
              label: 'A network cannot have a layer with 64 neurons.',
              feedback: 'It can. The input and output layers here already have 64.',
            },
            {
              label: 'The reconstruction error would get much worse.',
              feedback: 'The opposite: copying is easy, so the error could be near zero. That is the problem.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="how-it-learns" title="How it learns">
        <p>
          There are no labels. The picture is its own answer: the network is asked to output what went in. To score
          an attempt, compare output and input pixel by pixel. The average of the squared differences is the{' '}
          <KeyTerm id="mse">mean squared error (MSE)</KeyTerm>. Here it measures{' '}
          <KeyTerm id="reconstruction-error">reconstruction error</KeyTerm>: 0 means a perfect copy.
        </p>
        <MathReveal
          steps={[
            {
              tex: 'z = f(x), \\qquad \\hat{x} = g(z)',
              explain: 'x is the picture, f is the encoder, z is the code, g is the decoder, x̂ is the rebuilt picture.',
            },
            {
              tex: '\\text{MSE} = \\frac{1}{64} \\sum_{i=1}^{64} (x_i - \\hat{x}_i)^2',
              explain:
                'Example: 8 pixels are fully wrong and 56 are perfect. Then MSE = 8 × 1² / 64 = 0.125.',
            },
            {
              tex: 'z = \\tanh(W_1 x + b_1), \\qquad \\hat{x} = \\sigma(W_2 z + b_2)',
              explain:
                'The networks in the widget above have one layer on each side. tanh keeps each code number between −1 and 1. The sigmoid σ keeps each pixel between 0 and 1.',
            },
            {
              tex: '\\min_{W_1, b_1, W_2, b_2} \\; \\text{average loss over all pictures}',
              explain:
                'Training changes the weights to shrink the loss. These networks use the log loss from logistic regression for each pixel, with the Adam optimizer. We report MSE because it is easier to read.',
            },
          ]}
        >
          <p>
            In words: squeeze the picture into a code, rebuild it, measure how far off you are, and nudge all the
            weights to be less wrong. Repeat a few hundred times.
          </p>
        </MathReveal>
        <p>
          This should remind you of <LessonRef slug="pca">PCA</LessonRef>, which also describes each item with a few
          numbers and rebuilds it. PCA can only use flat directions: straight lines and planes. An autoencoder with
          curved <LessonRef slug="activation-functions">activation functions</LessonRef> can bend. In fact, an
          autoencoder with no curves at all, trained on MSE, can do no better than PCA: it ends up finding the same
          flat space. PCA is faster and has no settings to tune, so try it first.
        </p>
        <QuickCheck
          question="What labels does an autoencoder need for its training pictures?"
          options={[
            {
              label: 'None. Each picture is its own target.',
              correct: true,
              feedback:
                'Right. This makes it unsupervised learning (some call it self-supervised): the data supplies the answer.',
            },
            {
              label: 'The name of each picture, such as “Plus” or “Ring”.',
              feedback: 'The network never sees the names. It is only asked to rebuild the pixels.',
            },
            {
              label: 'The correct code for each picture.',
              feedback: 'Nobody writes the codes. The network invents them while it learns.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="latent-space" title="The map of codes">
        <p>
          Give the network a code of just 2 numbers, and every picture becomes a point on a flat map. The space of
          all codes is called the <KeyTerm id="latent-space">latent space</KeyTerm>. “Latent” means hidden: nobody
          told the network what each number should mean.
        </p>
        <p>
          This network has an extra layer on each side (64 → 16 → 2 → 16 → 64), so 2 numbers are enough for all 12
          pictures. The decoder accepts any point, even one that no picture was given.
        </p>

        <LatentExplorer />

        <p>
          Near a thumbnail you get that picture. Between thumbnails you often get a mix, or a shape that looks like
          nothing. Training only checked the 12 points where pictures sit. Nothing told the decoder what to draw
          everywhere else.
        </p>
        <QuickCheck
          question="You pick a random point far from every thumbnail. What should you expect?"
          options={[
            {
              label: 'A picture, but maybe a strange or blurry one.',
              correct: true,
              feedback: 'Right. The decoder always outputs 64 pixels, but it was never trained on that point.',
            },
            {
              label: 'An error, because no picture has that code.',
              feedback: 'The decoder is plain arithmetic. Any 2 numbers give 64 outputs.',
            },
            {
              label: 'Always a clean, realistic new drawing.',
              feedback: 'Nothing in training asks for that. The VAE below is one way to get closer.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="denoising" title="Cleaning up noise">
        <p>
          Change the game a little. Damage the picture before it goes in, but still ask for the clean original. Now
          copying is useless: the network must learn what a good picture looks like. This is a{' '}
          <KeyTerm id="denoising-autoencoder">denoising autoencoder</KeyTerm>.
        </p>
        <p>
          Below are two networks with the same shape (64 → 32 → 8 → 32 → 64). One trained on clean inputs. The
          other trained with about 15% of pixels flipped, freshly at random at every step.
        </p>

        <DenoisingDemo />

        <p>
          The narrow code already removes some noise, because random specks do not fit through it. Training with
          noise usually helps more. Neither network is magic: flip enough pixels and the original is gone. Try “New
          noise” a few times, since one lucky draw can mislead you.
        </p>
        <Example title="Where this is used">
          <p>
            Removing grain from photos or hiss from audio. Spotting faulty items: an autoencoder trained only on
            normal parts rebuilds a cracked part badly, so a high reconstruction error raises a flag. The same “damage
            it, then repair it” idea is at the heart of <LessonRef slug="diffusion-models">diffusion models</LessonRef>.
          </p>
        </Example>
        <QuickCheck
          question="During denoising training, what is the network’s target output?"
          options={[
            {
              label: 'The clean picture.',
              correct: true,
              feedback: 'Right. Noisy goes in, and the error is measured against the clean original.',
            },
            {
              label: 'The noisy picture it was given.',
              feedback: 'Then it would learn to keep the noise.',
            },
            {
              label: 'The noise by itself.',
              feedback:
                'Some models, including many diffusion models, do predict the noise. This one outputs the clean picture.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="vae" title="VAEs: a map you can sample">
        <p>
          Suppose you want new pictures. You could pick a random code and decode it. But you saw the trouble: the
          map has gaps, and you do not even know which area to pick from.
        </p>
        <p>
          A <KeyTerm id="variational-autoencoder">variational autoencoder (VAE)</KeyTerm> changes two things. First,
          the encoder gives a small cloud of codes, not one exact point, and the decoder must rebuild the picture
          from any point in the cloud. So neighbouring points learn to draw similar things. Second, a penalty pulls
          all the clouds toward the middle of the map, which closes large gaps. To make something new, you pick a
          random point near the middle and decode it.
        </p>
        <MathReveal
          steps={[
            {
              tex: 'z = \\mu + \\sigma \\cdot \\varepsilon, \\qquad \\varepsilon \\sim \\mathcal{N}(0, 1)',
              explain:
                'For each code number, the encoder outputs a centre μ and a width σ. ε is a random number from a bell curve. Writing z this way lets backpropagation reach μ and σ.',
            },
            {
              tex: '\\text{loss} = \\text{reconstruction error} + \\text{KL}',
              explain: 'Two goals that pull against each other: copy well, and keep the clouds tidy.',
            },
            {
              tex: '\\text{KL} = \\frac{1}{2} \\sum_{j} \\left( \\mu_j^2 + \\sigma_j^2 - 1 - \\ln \\sigma_j^2 \\right)',
              explain:
                'The penalty (Kullback–Leibler divergence) from the standard bell curve. It is 0 only when μ = 0 and σ = 1, and grows as a cloud drifts away or shrinks to a dot.',
            },
          ]}
        >
          <p>
            In words: blur each code a little on purpose, and charge a fee for clouds that stray from the middle or
            become too thin.
          </p>
        </MathReveal>
        <Note>
          <p>
            The widgets on this page use ordinary autoencoders, not VAEs. VAE outputs also tend to look a bit
            blurry. Many image generators today use diffusion models, often working inside the code space of an
            autoencoder.
          </p>
        </Note>
        <QuickCheck
          question="What goes wrong if you remove the penalty that pulls the clouds together?"
          options={[
            {
              label: 'The clouds can shrink to dots and spread far apart, leaving gaps again.',
              correct: true,
              feedback:
                'Right. Copying is easiest with exact points that are far apart, which is an ordinary autoencoder.',
            },
            {
              label: 'The network can no longer rebuild its training pictures.',
              feedback: 'It rebuilds them at least as well, since copying is now its only goal.',
            },
            {
              label: 'Nothing. The penalty only makes training faster.',
              feedback: 'It shapes the map. Without it you lose the ability to sample sensibly.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
