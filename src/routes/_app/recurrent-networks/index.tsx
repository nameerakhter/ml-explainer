import { createFileRoute } from '@tanstack/react-router'

import GateMemory from './-components/gate-memory'
import MemoryFade from './-components/memory-fade'
import UnrolledRnn from './-components/unrolled-rnn'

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
  Warning,
} from '@/components/lesson'
import { runDevChecks } from '@/lib/ml/dev-checks'
import { fadeGradientError } from '@/lib/ml/recurrent'

if (import.meta.env.DEV) {
  runDevChecks('recurrent-networks', {
    'fading memory, w = 0.9': () => fadeGradientError(0.9, 12),
    'fading memory, w = 1.3': () => fadeGradientError(1.3, 12),
  })
}

export const Route = createFileRoute('/_app/recurrent-networks/')({
  head: () => ({
    meta: [{ title: 'Recurrent Neural Networks — ML Explainer' }],
  }),
  component: RecurrentNetworksPage,
})

function RecurrentNetworksPage() {
  return (
    <LessonLayout
      slug="recurrent-networks"
      recap={[
        'Explain why word order needs memory.',
        'Follow a recurrent network as it updates its hidden state one word at a time, with the same weights at every step.',
        'Explain why the signal from early words fades (vanishing gradients).',
        'Describe what a gate does, and why LSTMs and GRUs remember longer.',
      ]}
    >
      <LessonSection id="order" title="Order matters">
        <p>
          “Dog bites man” is a normal day. “Man bites dog” is news. Both use the same three words.
          How can a network tell them apart?
        </p>
        <p>
          The networks in{' '}
          <LessonLink slug="multilayer-perceptron">layers &amp; the XOR problem</LessonLink> take a
          fixed set of numbers all at once. A sentence can have 3 words or 300. It is a{' '}
          <KeyTerm id="sequence">sequence</KeyTerm>: a list where order carries meaning. We need a
          network that reads it step by step and remembers what it saw. That is a{' '}
          <KeyTerm id="recurrent-neural-network">recurrent neural network</KeyTerm> (RNN).
        </p>
        <Note>
          This lesson builds on{' '}
          <LessonLink slug="backpropagation">backpropagation</LessonLink> and{' '}
          <LessonLink slug="training-deep-networks">training deep networks</LessonLink>.
        </Note>
      </LessonSection>

      <LessonSection id="memory" title="A memory you carry along">
        <Analogy title="Reading with one sticky note">
          <p>
            Imagine you read a sentence through a tiny slot, one word at a time. You may keep one
            small sticky note. After each word, you rewrite the note using two things: the old note
            and the new word. At the end, the note is all you have.
          </p>
        </Analogy>
        <p>
          In an RNN, the sticky note is a short list of numbers called the{' '}
          <KeyTerm id="hidden-state">hidden state</KeyTerm>. Ours has 3 numbers. Real ones have
          hundreds. Each word here is one <KeyTerm id="token">token</KeyTerm>: one piece of the
          sequence.
        </p>

        <UnrolledRnn />

        <Note>
          The weights in this demo are random, not trained. So the numbers have no meaning yet. What
          is real is the mechanism: the memory depends on each word and on the order of the words.
        </Note>

        <p>
          The picture above is the network <em>unrolled</em>: one row per word. It looks like a deep
          network, but every row uses the <strong>same</strong> weights. That is why one small RNN can
          read a sentence of any length.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'h_t = \\tanh\\left(W_x\\, x_t + W_h\\, h_{t-1} + b\\right)',
              explain:
                'x_t is the word at step t. Here it is a list with a 1 for that word and 0 for the others. h_{t−1} is the old memory. The same W_x, W_h and b are used at every step.',
            },
            {
              tex: 'h_0 = (0, 0, 0)',
              explain: 'Before the first word, the memory is empty. tanh keeps every number between −1 and +1.',
            },
          ]}
        >
          <p>
            In words: mix the new word with the old memory, then squash the result with tanh (see{' '}
            <LessonLink slug="activation-functions">activation functions</LessonLink>).
          </p>
        </MathReveal>

        <QuickCheck
          question="An RNN reads a 50-word sentence. How many different sets of weights does it use?"
          options={[
            {
              label: 'One, reused at all 50 steps.',
              correct: true,
              feedback: 'Yes. Only the hidden state changes from step to step. The weights stay the same.',
            },
            {
              label: '50, one per word position.',
              feedback: 'Then it could not read a 51-word sentence. An RNN reuses one set.',
            },
            {
              label: 'One per word in the dictionary.',
              feedback: 'Words enter as different inputs, but they pass through the same weights.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="fading" title="Memory fades">
        <p>
          To learn, the network must know how each word affected the result. It runs{' '}
          <KeyTerm id="backpropagation">backpropagation</KeyTerm> back through the unrolled rows. This
          is called <KeyTerm id="backpropagation-through-time">backpropagation through time</KeyTerm>.
          Blame from the last step must travel back to the first word, one multiplication per step.
        </p>
        <p>
          Think of the whisper game. Each person passes the message on a little weaker. After many
          people, the first word is lost. Try it with a simpler RNN whose memory is just{' '}
          <em>one</em> number.
        </p>

        <MemoryFade />

        <p>
          This is the <KeyTerm id="vanishing-gradients">vanishing-gradient problem</KeyTerm>. In “The
          keys that I left on the table yesterday <em>are</em> gone”, the verb depends on “keys”, far
          behind. A plain RNN gets very little training signal for such long links.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'h_t = \\tanh(w\\, h_{t-1} + x_t)',
              explain: 'The one-number RNN in the demo. Word 1 has x = 1. All later words have x = 0.',
            },
            {
              tex: '\\frac{\\partial h_T}{\\partial x_1} = (1 - h_1^2) \\prod_{t=2}^{T} w\\,(1 - h_t^2)',
              explain:
                'Chain rule: one factor per step. (1 − h²) is the slope of tanh. It is never above 1.',
            },
            {
              tex: '0.9^{29} \\approx 0.047 \\qquad 1.1^{29} \\approx 15.9',
              explain:
                'Even with a perfect slope of 1, a factor below 1 repeated 29 times gets tiny. A factor above 1 gets huge. The real tanh slope makes it smaller still.',
            },
          ]}
        >
          <p>In words: many numbers multiplied together either shrink to nothing or blow up.</p>
        </MathReveal>

        <Warning title="The opposite problem">
          <p>
            In bigger networks, the product can also grow very large. This is{' '}
            <KeyTerm id="exploding-gradients">exploding gradients</KeyTerm>. A common fix is{' '}
            <KeyTerm id="gradient-clipping">gradient clipping</KeyTerm>: if the gradient is too big,
            shrink it before the step. It does not fix vanishing.
          </p>
        </Warning>

        <QuickCheck
          question="A plain RNN learns short links well but misses links 40 words apart. Why?"
          options={[
            {
              label: 'The training signal shrinks as it travels back through many steps.',
              correct: true,
              feedback: 'Yes. It is a long product of factors, mostly below 1.',
            },
            {
              label: 'The network runs out of weights after 40 words.',
              feedback: 'The same weights are reused. Nothing runs out.',
            },
            {
              label: 'A bigger learning rate is impossible.',
              feedback:
                'You can raise the learning rate, but it enlarges every step. It does not restore the signal from early words compared with late ones.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="gates" title="Gates: choose what to keep">
        <p>
          A plain RNN rewrites its whole memory at every word. Better: let the network decide, for
          each word, how much to keep and how much to write. A{' '}
          <KeyTerm id="gate">gate</KeyTerm> is a number between 0 and 1 that multiplies a signal. 0
          means closed. 1 means fully open.
        </p>
        <Analogy title="A notebook with a lock">
          <p>
            You write “subject: plural” on a page. While you read the filler words, you keep the page
            locked. When a new sentence starts, you erase it.
          </p>
        </Analogy>

        <GateMemory />

        <p>
          Here you set the gates by hand, and they are the same for every filler word. In a real
          network the gates are computed at each step from the current word and the memory, and the
          network <em>learns</em> when to open them.
        </p>

        <KeyIdea title="Why gates help with fading">
          <p>
            With a keep gate close to 1, the memory is copied almost unchanged. The training signal
            can travel back along the same path without shrinking much.
          </p>
        </KeyIdea>

        <p>
          Two popular designs use this idea. The <KeyTerm id="lstm">LSTM</KeyTerm> has a separate
          memory line with three gates: forget, input and output. The <KeyTerm id="gru">GRU</KeyTerm>{' '}
          is a simpler version with two gates.
        </p>

        <MathReveal
          label="Show the LSTM and GRU equations"
          steps={[
            {
              tex: 'f_t,\\ i_t,\\ o_t = \\sigma(W x_t + U h_{t-1} + b)',
              explain:
                'Forget, input and output gates. Each has its own W, U and b. σ is the sigmoid, so every gate is between 0 and 1.',
            },
            {
              tex: 'c_t = f_t \\odot c_{t-1} + i_t \\odot \\tanh(W_c x_t + U_c h_{t-1} + b_c)',
              explain:
                'LSTM memory line. f is your keep gate and i is your write gate. ⊙ means multiply number by number.',
            },
            {
              tex: 'h_t = o_t \\odot \\tanh(c_t)',
              explain: 'The output gate picks what part of the memory to show at this step.',
            },
            {
              tex: 'h_t = z_t \\odot h_{t-1} + (1 - z_t) \\odot \\tanh\\left(W x_t + U (r_t \\odot h_{t-1}) + b\\right)',
              explain:
                'GRU. z is the keep gate, so writing is 1 − z. r is a reset gate. Some books swap z and 1 − z.',
            },
          ]}
        >
          <p>In words: new memory = (keep × old memory) + (write × new idea).</p>
        </MathReveal>

        <QuickCheck
          question="A memory cell has keep gate 1 and write gate 0 for ten words. What happens to it?"
          options={[
            {
              label: 'It stays exactly the same.',
              correct: true,
              feedback: 'Yes. Keep everything and add nothing: the value is copied ten times.',
            },
            {
              label: 'It becomes zero.',
              feedback: 'That is a keep gate of 0.',
            },
            {
              label: 'It takes the value of the last word.',
              feedback: 'The write gate is 0, so new words cannot get in.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="limits" title="Where RNNs stand">
        <p>
          Gated RNNs powered translation and speech recognition for years. They still have two limits.
          They must read step by step, which is slow to train. And very long links can still fade.
        </p>
        <p>
          <LessonLink slug="attention">Attention</LessonLink> lets a model look back at any earlier
          word directly. It is the key idea behind{' '}
          <LessonLink slug="transformers">transformers</LessonLink>, which now dominate language
          tasks.
        </p>
        <QuickCheck
          question="What is the main difference between an LSTM and a plain RNN?"
          options={[
            {
              label: 'The LSTM uses gates to decide what to keep, write and show.',
              correct: true,
              feedback: 'Yes. This protects the memory over many steps.',
            },
            {
              label: 'The LSTM uses new weights at every word.',
              feedback: 'Like a plain RNN, it reuses the same weights at every step.',
            },
            {
              label: 'The LSTM reads all words at the same time.',
              feedback: 'It still reads one word at a time. Transformers can process words in parallel.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
