import { createFileRoute } from '@tanstack/react-router'

import QkvWalkthrough from './-components/qkv-walkthrough'
import SentenceAttention from './-components/sentence-attention'
import TemperatureExplorer from './-components/temperature-explorer'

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
  Warning,
} from '@/components/lesson'
import { attentionSanityError } from '@/lib/ml/attention'
import { runDevChecks } from '@/lib/ml/dev-checks'

if (import.meta.env.DEV) {
  runDevChecks('attention', { 'running example numbers': attentionSanityError })
}

export const Route = createFileRoute('/_app/attention/')({
  head: () => ({
    meta: [{ title: 'Attention — ML Explainer' }],
  }),
  component: AttentionPage,
})

function AttentionPage() {
  return (
    <LessonLayout
      slug="attention"
      intro="Read this: “The animal didn’t cross the street because it was too tired.” What is “it”? You knew at once. A model has to work it out, and attention is how."
      recap={[
        'Say what attention does: each word takes a weighted mix of information from other words.',
        'Name the three roles: the query asks, the keys are matched, the values are collected.',
        'Compute it by hand: dot products, divide, softmax, weighted sum.',
        'Explain why the scores are divided by √d before the softmax.',
        'Remember that attention weights show where information came from, not a full reason for an answer.',
      ]}
    >
      <LessonSection id="focus" title="Words need other words">
        <p>
          A word on its own can be unclear. “It” could be the animal or the
          street. To understand “it”, you look back at the other words. You also
          give some of them more weight than others.
        </p>
        <p>
          A model that reads text starts by turning each word into a list of
          numbers, called a <KeyTerm id="word-vector">word vector</KeyTerm>. The
          lesson on{' '}
          <LessonLink slug="embeddings">embeddings</LessonLink> covers where
          those numbers come from. At first, the vector for “it” is the same in
          every sentence. It does not yet know what “it” refers to here.
        </p>
        <p>
          <KeyTerm id="attention">Attention</KeyTerm> fixes this. Each word
          looks at the others, decides how much each one matters, and mixes in
          their information.
        </p>
        <Analogy>
          <p>
            You highlight a page while you study a question. Some lines get a
            bright mark, some a faint one, most get none. Then you answer using
            mostly the bright lines.
          </p>
        </Analogy>

        <SentenceAttention />

        <QuickCheck
          question="In the “tired” sentence, “it” gives a large weight to “animal”. What does that weight mean?"
          options={[
            {
              label: '“it” takes a large share of its new information from “animal”.',
              correct: true,
              feedback: 'Yes. A weight is a share of the mix. The shares for one word add up to 100%.',
            },
            {
              label: '“animal” is the next word the model will write.',
              feedback: 'Attention does not pick the next word. It moves information between the words that are already there.',
            },
            {
              label: 'The model deletes all the other words.',
              feedback: 'Other words keep smaller shares. They still count a little.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="qkv" title="Query, key and value">
        <p>
          How does a word decide where to look? Each word gets three small
          vectors.
        </p>
        <ul>
          <li>
            The <KeyTerm id="query">query</KeyTerm> says what this word is
            looking for. For “it”: “which living thing am I?”
          </li>
          <li>
            The <KeyTerm id="attention-key">key</KeyTerm> says what a word
            offers to be found by. For “animal”: “I am a living thing.”
          </li>
          <li>
            The <KeyTerm id="attention-value">value</KeyTerm> is the information
            a word hands over when it is picked.
          </li>
        </ul>
        <Analogy>
          <p>
            In a library, you bring a question (query). Each book has a label on
            its spine (key). You take what is inside the books whose labels
            match (value). Here you take a bit of every book, and more of the
            better matches.
          </p>
        </Analogy>
        <p>
          To measure a match, we use the{' '}
          <KeyTerm id="dot-product">dot product</KeyTerm>: multiply the two
          vectors number by number, then add. A bigger result means a better
          match. A function called <KeyTerm id="softmax">softmax</KeyTerm> then
          turns the scores into shares that add up to 1. Last, we add up the
          values, each times its share. That sum is the new vector for the word.
        </p>

        <QkvWalkthrough />

        <MathReveal
          steps={[
            {
              tex: 's_i = q \\cdot k_i = q_1 k_{i1} + q_2 k_{i2}',
              explain: (
                <>
                  <Tex>q</Tex> is the query and <Tex>k_i</Tex> is the key of word{' '}
                  <Tex>i</Tex>. For “animal”: 2×2 + 0.5×0 = 4.
                </>
              ),
            },
            {
              tex: 'a_i = \\frac{e^{s_i/\\sqrt{d}}}{\\sum_j e^{s_j/\\sqrt{d}}}',
              explain:
                'This is softmax. e ≈ 2.718. Raising e to a score makes every number positive, and dividing by the total makes the shares add to 1. d is the length of a key, here 2.',
            },
            {
              tex: '\\text{output} = \\sum_i a_i\\, v_i',
              explain:
                'Each value vᵢ is counted in proportion to its share. With the starting numbers: 0.682×[1, 0] + 0.082×[0, 1] + 0.236×[0.5, 0.5] = [0.8, 0.2].',
            },
          ]}
        >
          <p>In words: compare, turn into shares, then mix.</p>
        </MathReveal>

        <QuickCheck
          question="You change only the value of “animal”. The query and all keys stay the same. What changes?"
          options={[
            {
              label: 'The output changes. The weights stay the same.',
              correct: true,
              feedback: 'Yes. Weights come only from the query and keys. Values decide what gets mixed.',
            },
            {
              label: 'The weights change. The output stays the same.',
              feedback: 'Weights are computed from the query and keys, so a value cannot change them.',
            },
            {
              label: 'Both the weights and the output change.',
              feedback: 'Look at steps 1 to 3 in the widget: no value appears in them.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="scale" title="Why divide before the softmax?">
        <p>
          Softmax is very sensitive to the size of the scores. If you multiply
          all scores by 10, the biggest one takes almost everything. If you
          divide them by 10, every word gets about the same share. The number
          you divide by is often called the{' '}
          <KeyTerm id="temperature">temperature</KeyTerm>.
        </p>

        <TemperatureExplorer />

        <p>
          Real models use long keys, often 64 numbers or more. A dot product
          then adds up many terms, so scores grow large. Softmax would give one
          word nearly all the attention, and learning would slow down. So
          attention divides by <Tex>{'\\sqrt{d}'}</Tex>, the square root of the
          key length. With <Tex>d = 64</Tex>, that is 8.
        </p>
        <MathReveal
          steps={[
            {
              tex: 'q \\cdot k = \\sum_{j=1}^{d} q_j k_j',
              explain: 'A dot product is a sum of d small products.',
            },
            {
              tex: '\\text{spread of } q \\cdot k \\approx \\sqrt{d}',
              explain:
                'Assume the numbers in q and k are independent, average 0 and have spread 1. Then the typical size of the sum is √d. Dividing by √d brings it back to about 1.',
            },
          ]}
        >
          <p>In words: longer vectors make bigger scores, so we shrink them back.</p>
        </MathReveal>
        <Note>
          <p>
            You may have seen a “temperature” setting in chatbots. It is the
            same trick in a different place: it divides the scores for the next
            word, not the attention scores.
          </p>
        </Note>

        <QuickCheck
          question="You make the temperature very small, close to 0. What happens?"
          options={[
            {
              label: 'The word with the top score gets almost all the attention.',
              correct: true,
              feedback: 'Yes. Dividing by a tiny number stretches the gaps between scores.',
            },
            {
              label: 'All words get the same share.',
              feedback: 'That happens when the temperature is very large.',
            },
            {
              label: 'All shares become 0.',
              feedback: 'Softmax shares always add up to 1.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="whole" title="Every word, all at once">
        <p>
          We followed only “it”. In a real layer, every word does the same
          thing at the same time, with its own query. This is{' '}
          <KeyTerm id="self-attention">self-attention</KeyTerm>: the words of a
          sentence attend to each other.
        </p>
        <p>
          Where do the three vectors come from? The model multiplies each word
          vector by three tables of weights: one for queries, one for keys, one
          for values. Those weights are learned by{' '}
          <LessonLink slug="backpropagation">backpropagation</LessonLink>, like
          the weights in any network. Nobody writes the rule “it means the
          animal”.
        </p>
        <p>
          Real models also run several attentions side by side, called heads.
          Each head can learn to look for a different kind of link.
        </p>
        <MathReveal
          steps={[
            {
              tex: '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{Q K^{\\top}}{\\sqrt{d}}\\right) V',
              explain:
                'Q, K and V stack the queries, keys and values of all words into tables, one row per word. The softmax works on each row. It is the same four steps, done for every word in one go.',
            },
          ]}
        >
          <p>In words: one table calculation does the whole sentence.</p>
        </MathReveal>

        <Warning>
          <p>
            It is tempting to read attention weights as “why the model decided”.
            Be careful. A real model has many heads and many layers, and their
            patterns are often hard to read. Attention also ignores word order
            by itself, so models must add position information. The{' '}
            <LessonLink slug="transformers">transformers</LessonLink> lesson puts
            these pieces together.
          </p>
        </Warning>

        <QuickCheck
          question="Who chooses the numbers that turn a word vector into its query, key and value?"
          options={[
            {
              label: 'Training: they are weights learned from data.',
              correct: true,
              feedback: 'Yes. They start random and change to lower the loss.',
            },
            {
              label: 'A programmer writes a grammar rule for each word.',
              feedback: 'No one writes rules. The toy numbers in this lesson were set by hand only to show the idea.',
            },
            {
              label: 'They are the same as the attention weights.',
              feedback: 'Attention weights are computed fresh for each sentence. The learned weights stay fixed after training.',
            },
          ]}
        />

        <KeyIdea>
          <p>
            Attention lets each word build its meaning from the words around it,
            by taking more from the ones that match what it is looking for.
          </p>
        </KeyIdea>
      </LessonSection>
    </LessonLayout>
  )
}
