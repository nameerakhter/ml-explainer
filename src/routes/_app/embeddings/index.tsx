import { createFileRoute } from '@tanstack/react-router'

import LookupTable from './-components/lookup-table'
import NeighborMap from './-components/neighbor-map'
import WordArithmetic from './-components/word-arithmetic'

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
  Warning,
} from '@/components/lesson'

export const Route = createFileRoute('/_app/embeddings/')({
  head: () => ({ meta: [{ title: 'Embeddings — ML Explainer' }] }),
  component: EmbeddingsPage,
})

function EmbeddingsPage() {
  return (
    <LessonLayout
      slug="embeddings"
      intro="A pet shop search box gets “puppy”. It should also show dog food. But to a computer, “puppy” and “dog” are just two different strings of letters. How can it know they are related?"
      recap={[
        'Say why word ID numbers and one-hot rows carry no meaning.',
        'Describe an embedding: a list of numbers for each word, where similar words get similar lists.',
        'Compare two words with cosine similarity, which looks at direction and ignores length.',
        'Explain what “king − man + woman ≈ queen” means, and why it does not always work.',
        'Show how a one-hot row times the embedding table picks out one row.',
      ]}
    >
      <LessonSection id="numbers" title="Words need numbers">
        <p>
          A network like the{' '}
          <LessonLink slug="multilayer-perceptron">
            multilayer perceptron
          </LessonLink>{' '}
          can only multiply and add. So every word must become numbers first.
          The list of all words a model knows is its{' '}
          <KeyTerm id="vocabulary">vocabulary</KeyTerm>.
        </p>
        <p>
          First idea: number the words. cat = 1, dog = 2, car = 3. Now the model
          thinks dog is “between” cat and car, and that car is three times a
          cat. That is nonsense: the numbers are only name tags.
        </p>
        <p>
          Second idea: <KeyTerm id="one-hot-encoding">one-hot encoding</KeyTerm>
          , which you met with{' '}
          <LessonLink slug="data-and-features">data and features</LessonLink>.
          With 3 words: cat = [1, 0, 0], dog = [0, 1, 0], car = [0, 0, 1]. No
          false order. But now every word is equally different from every other
          word. “dog” is no closer to “cat” than to “car”.
        </p>
        <Analogy title="A town map">
          <p>
            In many towns, similar shops sit on the same street. If you know
            where the bakery is, you know roughly where to look for cakes. We
            want the same for words: give each word a position, and put related
            words close by.
          </p>
        </Analogy>
        <QuickCheck
          question="What is wrong with one-hot rows for a pet shop search?"
          options={[
            {
              label:
                '“puppy” is exactly as different from “dog” as it is from “truck”.',
              correct: true,
              feedback:
                'Yes. Every pair of different one-hot rows looks the same, so they carry no meaning.',
            },
            {
              label: 'They put the words in a false order.',
              feedback:
                'That is the problem with ID numbers (1, 2, 3). One-hot rows have no order.',
            },
            {
              label: 'Two words can get the same row.',
              feedback:
                'Each word has its 1 in its own position, so all rows are different.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="map" title="Put words on a map">
        <p>
          Give each word two numbers, and you can draw it as a point. Below, 20
          words have a place on a map. Imagine an arrow from the center to each
          word. Two words are alike when their arrows point the same way.
        </p>

        <NeighborMap />

        <p>
          Some neighbors look odd: <em>man</em> and <em>prince</em> point almost
          the same way. Two numbers leave only one thing to vary, the angle.
          There is not enough room to keep every meaning apart, which is one
          reason real embeddings use many more.
        </p>

        <p>
          The list of numbers for a word is its{' '}
          <KeyTerm id="embedding">embedding</KeyTerm>. A list of numbers like
          this is also called a <KeyTerm id="vector">vector</KeyTerm>. The score
          next to each neighbor is the{' '}
          <KeyTerm id="cosine-similarity">cosine similarity</KeyTerm>. It is{' '}
          <strong>1</strong> when two arrows point the same way,{' '}
          <strong>0</strong> when they are at a right angle, and{' '}
          <strong>−1</strong> when they point in opposite directions.
        </p>

        <MathReveal
          steps={[
            {
              tex: '\\mathbf{a} \\cdot \\mathbf{b} = a_1 b_1 + a_2 b_2',
              explain:
                'The dot product: multiply the numbers in matching positions, then add.',
            },
            {
              tex: '\\lVert \\mathbf{a} \\rVert = \\sqrt{a_1^2 + a_2^2}',
              explain: 'The length of the arrow, from Pythagoras.',
            },
            {
              tex: '\\cos(\\mathbf{a}, \\mathbf{b}) = \\frac{\\mathbf{a} \\cdot \\mathbf{b}}{\\lVert \\mathbf{a} \\rVert \\, \\lVert \\mathbf{b} \\rVert}',
              explain:
                'Dividing by both lengths removes the size of the arrows. Only the direction is left.',
            },
            {
              tex: '\\cos(\\text{king}, \\text{man}) = \\frac{(-3.6)(-4) + (8.6)(4.6)}{9.32 \\times 6.10} = \\frac{53.96}{56.83} \\approx 0.949',
              explain:
                'With the map’s starting positions: king = (−3.6, 8.6) and man = (−4, 4.6). Very similar.',
            },
            {
              tex: '\\cos(\\text{king}, \\text{car}) = \\frac{(-3.6)(1) + (8.6)(-8)}{9.32 \\times 8.06} = \\frac{-72.4}{75.17} \\approx -0.963',
              explain: 'car = (1, −8) points almost the opposite way.',
            },
          ]}
        >
          <p>
            In words: multiply matching numbers and add them up, then divide by
            the two arrow lengths. The result only depends on the angle between
            the arrows.
          </p>
        </MathReveal>

        <Note>
          <p>
            In real embeddings, a score near −1 does not mean “opposite
            meaning”. Words like “hot” and “cold” appear in similar sentences,
            so they usually get <em>similar</em> vectors.
          </p>
        </Note>

        <QuickCheck
          question="You double both numbers of “dog”. What happens to its cosine similarity with “cat”?"
          options={[
            {
              label: 'It doubles.',
              feedback:
                'The top of the fraction doubles, but the length of “dog” below doubles too.',
            },
            {
              label: 'It stays the same.',
              correct: true,
              feedback:
                'Yes. The arrow gets longer but points the same way, and only direction counts.',
            },
            {
              label: 'It drops, because the points are now farther apart.',
              feedback:
                'That would be true for distance. Cosine similarity looks at the angle only.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="arithmetic" title="Directions can mean something">
        <p>
          Look at the step from <em>man</em> to <em>woman</em>: about 5.6 units
          to the right. The step from <em>king</em> to <em>queen</em> is almost
          the same. So you can do sums with words: start at <em>king</em>, take
          away <em>man</em>, add <em>woman</em>, and see where you land.
        </p>

        <WordArithmetic />

        <Warning title="This map is rigged, and real ones are messier">
          <p>
            We placed the words so that these sums work. Real embeddings are
            learned, and have hundreds or thousands of numbers per word, not 2.
            Nobody can draw them directly. Some sums work well there and many do
            not.
          </p>
          <p>
            The usual test also skips the three input words, as the widget does.
            In real embeddings, without that rule, the answer is often just one
            of the words you started with.
          </p>
        </Warning>

        <QuickCheck
          question="What does “king − man + woman ≈ queen” tell you about an embedding?"
          options={[
            {
              label:
                'The step from man to woman is similar to the step from king to queen.',
              correct: true,
              feedback:
                'Yes. The same direction in the space carries a similar change in meaning.',
            },
            {
              label: 'The model understands what a monarch is.',
              feedback:
                'It only tells you about positions of points. Those positions reflect how words are used.',
            },
            {
              label: 'The first number always means gender.',
              feedback:
                'In this toy it roughly does. In a learned embedding, a single number usually has no clear meaning, and a “direction” mixes many numbers.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="lookup" title="Inside the model: a lookup table">
        <p>
          Where does a model keep these vectors? In one big table with a row for
          each word: the{' '}
          <KeyTerm id="embedding-matrix">embedding matrix</KeyTerm>. To get a
          word’s vector, look up its row.
        </p>

        <LookupTable />

        <p>
          So the one-hot row is still useful. Multiplying it by the table turns
          every row into zeros except one. Real code skips the multiplication
          and reads the row directly. The answer is the same.
        </p>

        <MathReveal
          steps={[
            {
              tex: '\\underbrace{\\mathbf{x}}_{1 \\times V} \\; \\underbrace{E}_{V \\times d} = \\underbrace{\\mathbf{e}}_{1 \\times d}',
              explain:
                'x is the one-hot row, V the vocabulary size, d the number of values per word.',
            },
            {
              tex: '[0, 0, 1, 0, 0, 0] \\; E = \\text{row 2 of } E = (-8, -2)',
              explain:
                'The 1 is in position 2 (counting from 0), so you get the row for “dog”.',
            },
            {
              tex: 'V \\times d = 50{,}257 \\times 768 = 38{,}597{,}376',
              explain:
                'The table of the small GPT-2 model. Its rows are word pieces rather than whole words.',
            },
          ]}
        >
          <p>
            In words: a one-hot row times the table returns one row. It is an
            ordinary network layer with no bias and no activation, so its
            entries are weights.
          </p>
        </MathReveal>

        <QuickCheck
          question="A vocabulary has 10,000 words and each gets 100 numbers. How big is the table?"
          options={[
            {
              label: '10,100 numbers',
              feedback:
                'Every word needs its own 100 numbers, so multiply instead of adding.',
            },
            {
              label: '1,000,000 numbers: 10,000 rows of 100.',
              correct: true,
              feedback: 'Yes. One row per word, one column per value.',
            },
            {
              label: '100 numbers, shared by all words.',
              feedback: 'Then every word would have the same vector.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="learning" title="Where do the numbers come from?">
        <p>
          Nobody types them in. The table starts with random numbers. Then the
          model trains on a task, such as guessing a missing word in a sentence.{' '}
          <LessonLink slug="backpropagation">Backpropagation</LessonLink> finds
          how each number affected the mistake, and{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>{' '}
          nudges it.
        </p>
        <p>
          “Please feed the ___” can end with <em>dog</em> or <em>puppy</em>.
          Words that fit the same gaps get nudged in similar ways, so their
          vectors drift together. That is how the search box learns that puppy
          and dog are related.
        </p>
        <Example>
          <p>
            In 2013, Google’s word2vec project released 300-number vectors for 3
            million words and phrases, learned from news text. Search and
            recommendation systems use the same idea for products, songs and
            videos.
          </p>
        </Example>
        <Warning>
          <p>
            Embeddings learn from human text, so they copy its habits, including
            unfair ones. For example, job words can end up closer to one gender
            than another. People who build with them need to test for this.
          </p>
        </Warning>
        <KeyIdea>
          <p>
            An embedding turns a name tag into a position. Positions are
            learned, so that words used in similar ways end up close.
          </p>
        </KeyIdea>
        <p>
          One problem is left. “Bank” gets one row, whether you sit on a river
          bank or visit a money bank. To read a word using the words around it,
          a model needs <LessonLink slug="attention">attention</LessonLink>.
        </p>
      </LessonSection>
    </LessonLayout>
  )
}
