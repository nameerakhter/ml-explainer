import { createFileRoute } from '@tanstack/react-router'

import BlockDiagram from './-components/block-diagram'
import MaskGrid from './-components/mask-grid'
import NextToken from './-components/next-token'
import PositionExplorer from './-components/position-explorer'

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

export const Route = createFileRoute('/_app/transformers/')({
  head: () => ({
    meta: [{ title: 'Transformers — ML Explainer' }],
  }),
  component: TransformersPage,
})

function TransformersPage() {
  return (
    <LessonLayout
      slug="transformers"
      recap={[
        'Say what a model like GPT does: predict the next token, again and again.',
        'Explain why word order needs positional encoding.',
        'Name the four steps of a transformer block and what each one is for.',
        'Explain why the causal mask hides later words.',
        'Predict how temperature changes the text a model writes.',
      ]}
    >
      <LessonSection id="next-word" title="One guess, over and over">
        <p>
          Type &quot;the cat sat on the&quot; into a chat assistant and it can
          continue the sentence. How? A model like GPT is a{' '}
          <KeyTerm id="language-model">language model</KeyTerm>. It does one
          job: look at the text so far and guess what comes next. To write a
          whole answer, it picks one guess, adds it to the text, and guesses
          again.
        </p>
        <Analogy title="The keyboard on your phone">
          <p>
            Your phone suggests the next word above the keyboard. Tap a
            suggestion again and again and you get a sentence. GPT does the same
            loop, with a far better guesser.
          </p>
        </Analogy>
        <p>
          The guesser does not read letters or whole words. It reads{' '}
          <KeyTerm id="token">tokens</KeyTerm>: words, pieces of words, or
          punctuation. A long word such as &quot;unbelievable&quot; may be split
          into several tokens. In this lesson, to keep things readable, one word
          is one token. Our running example is the sentence &quot;the cat sat on
          the mat&quot;.
        </p>
        <p>
          Below is a language model small enough to read completely. It counted
          which word follows which in 10 short sentences. That is all it knows.
        </p>

        <NextToken />

        <Warning title="This is a toy">
          <p>
            It looks only at the <em>last</em> word, so it can write nonsense
            like &quot;the cat ate the mat&quot;. GPT looks at everything written
            so far (up to a limit), has billions of learned numbers, and was
            trained on a huge amount of text. The loop is the same.
          </p>
        </Warning>

        <p>
          Temperature changes how bold the picking is. It does not change what
          the model learned.
        </p>
        <MathReveal
          steps={[
            {
              tex: 'p_i^{(T)} = \\frac{p_i^{1/T}}{\\sum_j p_j^{1/T}}',
              explain:
                'Raise each chance to the power 1/T, then divide by the total so they add to 1 again. T is the temperature.',
            },
            {
              tex: 'p = (0.8,\\ 0.2),\\ T = 0.5:\\quad (0.8^2,\\ 0.2^2) = (0.64,\\ 0.04) \\to (0.94,\\ 0.06)',
              explain: 'A low temperature makes the favourite even more likely.',
            },
            {
              tex: 'T = 2:\\quad (\\sqrt{0.8},\\ \\sqrt{0.2}) \\approx (0.89,\\ 0.45) \\to (0.67,\\ 0.33)',
              explain: 'A high temperature evens the chances out.',
            },
          ]}
        >
          <p>
            In words: low temperature exaggerates the gaps between chances, high
            temperature shrinks them, and temperature 1 leaves them alone. Real
            models apply it to their raw scores before turning them into
            chances, which gives the same result.
          </p>
        </MathReveal>

        <QuickCheck
          question="How does a model like GPT write a 200-token answer?"
          options={[
            {
              label: 'It writes the whole answer in one go.',
              feedback:
                'The network outputs chances for one next token at a time, not a whole answer.',
            },
            {
              label: 'It runs about 200 times, adding one token each time.',
              correct: true,
              feedback:
                'Yes. Each new token joins the text, and the longer text goes back in for the next guess.',
            },
            {
              label: 'It searches a database for a stored answer.',
              feedback:
                'There is no lookup of stored replies. The text is built token by token from learned numbers.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="position" title="Telling the model the order">
        <p>
          Each token is first turned into a list of numbers, called a vector (an
          embedding). The network then works with these lists. The part that
          compares words with each other, attention, does not know which word
          came first. Without help, &quot;dog bites man&quot; and &quot;man bites
          dog&quot; would look like the same bag of words.
        </p>
        <p>
          The fix: add a second list of numbers that depends only on the
          position. This is{' '}
          <KeyTerm id="positional-encoding">positional encoding</KeyTerm>. The
          original 2017 transformer built it from waves. Think of clock hands
          that turn at different speeds. One hand alone repeats soon, but all the
          hands together show a time you can tell apart from others.
        </p>

        <PositionExplorer />

        <MathReveal
          steps={[
            {
              tex: 'PE(pos, 2i) = \\sin\\!\\left(\\frac{pos}{10000^{2i/d}}\\right) \\quad PE(pos, 2i+1) = \\cos\\!\\left(\\frac{pos}{10000^{2i/d}}\\right)',
              explain:
                'pos is the position (0, 1, 2, …), d is the length of the vector (16 here), and i counts the pairs of numbers from 0 to d/2 − 1.',
            },
            {
              tex: '10000^{2 \\cdot 1/16} \\approx 3.16 \\;\\Rightarrow\\; PE(pos, 2) = \\sin(pos / 3.16)',
              explain:
                'Each later pair is divided by a bigger number, so its wave turns more slowly.',
            },
          ]}
        >
          <p>
            In words: each pair of numbers is a point going round a circle, and
            every pair goes round at its own speed. Many newer models learn the
            position numbers, or use a related trick that rotates vectors. The
            goal is the same: tell the model where each token is.
          </p>
        </MathReveal>

        <QuickCheck
          question="Why add position information at all?"
          options={[
            {
              label: 'So the model can tell word orders apart.',
              correct: true,
              feedback:
                'Yes. Attention alone ignores order, and order changes meaning.',
            },
            {
              label: 'So the model knows the spelling of each word.',
              feedback:
                'Which token it is comes from the token’s own vector. Position says where it sits.',
            },
            {
              label: 'To make the sentence shorter.',
              feedback:
                'Adding position numbers does not change how many tokens there are.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="block" title="The transformer block">
        <p>
          A <KeyTerm id="transformer">transformer</KeyTerm> is a stack of
          identical-looking blocks. Each block takes one vector per token and
          returns one improved vector per token. Picture a team meeting: first
          everyone listens to the others (attention), then each person goes back
          to their desk to think (the{' '}
          <KeyTerm id="feed-forward-network">feed-forward network</KeyTerm>).
        </p>
        <p>
          Attention is the lesson before this one in the track. In short: each
          token asks &quot;which earlier tokens matter to me?&quot; and mixes in
          information from them. After both halves comes a tidy-up step: a{' '}
          <KeyTerm id="residual-connection">residual connection</KeyTerm> and{' '}
          <KeyTerm id="layer-normalization">layer normalization</KeyTerm>.
        </p>

        <BlockDiagram />

        <Note title="Order of the tidy-up">
          <p>
            The diagram shows the order in the original 2017 design. Many newer
            models, including GPT-2 and GPT-3, normalize just{' '}
            <em>before</em> attention and feed-forward instead. The same parts
            are all there. Real layer norm also learns a scale and a shift.
          </p>
        </Note>
        <p>
          Stack many blocks (GPT-2 small has 12, GPT-3 has 96) and the vectors
          get richer at each level. After the last block, the vector of the last
          token is turned into a score for every token in the vocabulary. The
          scores become chances with softmax, a function that turns any list of
          numbers into positive shares that add to 1. That is the list you
          sampled from at the top.
        </p>
        <p>
          The feed-forward weights, and everything else, are learned by{' '}
          <LessonLink slug="backpropagation">backpropagation</LessonLink> and{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>: the
          model is shown real text and nudged to give the true next token a
          higher chance.
        </p>

        <QuickCheck
          question="What does the “add” in “add & norm” do?"
          options={[
            {
              label: 'Adds a new token to the sentence.',
              feedback:
                'Adding tokens happens in the generation loop, outside the block.',
            },
            {
              label: 'Adds the input of the part back to its output.',
              correct: true,
              feedback:
                'Yes. The part only has to learn a change to the vector, and the original is never lost.',
            },
            {
              label: 'Adds up the chances to 1.',
              feedback: 'That is softmax, which comes after the last block.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="mask" title="No peeking at the future">
        <p>
          During training, the model sees a whole sentence at once and practises
          guessing every next token in parallel. From &quot;the&quot; it should
          guess &quot;cat&quot;. From &quot;the cat&quot; it should guess
          &quot;sat&quot;. If a word could look ahead, it would copy the answer
          and learn nothing. The{' '}
          <KeyTerm id="causal-mask">causal mask</KeyTerm> blocks every look to
          the right.
        </p>

        <MaskGrid />

        <MathReveal
          steps={[
            {
              tex: '\\text{score}_{rc} = -\\infty \\quad \\text{when } c > r',
              explain:
                'r is the row (the word looking), c is the column (the word looked at). Later words get a score of minus infinity.',
            },
            {
              tex: '\\text{share}_{rc} = \\frac{e^{\\text{score}_{rc}}}{\\sum_k e^{\\text{score}_{rk}}}, \\qquad e^{-\\infty} = 0',
              explain:
                'Softmax turns scores into shares. A score of minus infinity becomes a share of exactly 0.',
            },
          ]}
        >
          <p>
            In words: hidden words get a share of zero, and the visible words
            split 100% between them.
          </p>
        </MathReveal>

        <KeyIdea title="The whole machine">
          <p>
            Tokens → vectors plus positions → many masked transformer blocks →
            chances for the next token → pick one → repeat. Chat assistants get
            further training on top, so they follow instructions, but this loop
            is still how they write.
          </p>
        </KeyIdea>

        <QuickCheck
          question="In a 5-word sentence with the causal mask on, how many words can word 3 look at?"
          options={[
            {
              label: '3',
              correct: true,
              feedback: 'Words 1, 2 and 3: everything before it, plus itself.',
            },
            {
              label: '2',
              feedback: 'A word can also look at itself.',
            },
            {
              label: '5',
              feedback:
                'Words 4 and 5 are in its future, so the mask hides them.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
