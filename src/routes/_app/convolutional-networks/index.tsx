import { createFileRoute } from '@tanstack/react-router'

import KernelPlayground from './-components/kernel-playground'
import LayerStack from './-components/layer-stack'
import PoolingDemo from './-components/pooling-demo'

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
} from '@/components/lesson'

export const Route = createFileRoute('/_app/convolutional-networks/')({
  head: () => ({
    meta: [{ title: 'Convolutional neural networks — ML Explainer' }],
  }),
  component: ConvolutionalNetworksPage,
})

function ConvolutionalNetworksPage() {
  return (
    <LessonLayout
      slug="convolutional-networks"
      recap={[
        'Explain why a fully connected network wastes numbers on pictures.',
        'Work out one output of a convolution: multiply the window by the kernel, then add.',
        'Say what a feature map is, and why edge, blur and sharpen kernels give different maps.',
        'Shrink a map with 2 × 2 max pooling and say what is kept and what is lost.',
        'Read a stack of convolution, pooling and dense layers, with its shapes.',
      ]}
    >
      <LessonSection id="pictures" title="A picture is a grid of numbers">
        <p>
          How does your phone find the digits on a bank card, or a face in a photo? To a computer, a
          picture is a grid of numbers. Each small square is a <KeyTerm id="pixel">pixel</KeyTerm>,
          and its number says how bright it is. Our running example is a tiny 8 × 8 picture of a
          handwritten “7”, where 0 is black and 9 is white. Real gray pictures usually use 0 to 255.
          A color picture has three such grids: red, green and blue.
        </p>
        <p>
          You could feed every pixel into the{' '}
          <LessonLink slug="multilayer-perceptron">multilayer network</LessonLink> you already know.
          Two problems appear. First, size: a small 200 × 200 color photo is 200 × 200 × 3 = 120,000
          numbers. One hidden layer of 1,000 neurons then needs about 120 million weights and biases.
          Second, the network does not know which pixels are neighbors. A “7” moved two pixels to the
          right looks like a completely new list of numbers.
        </p>
        <Analogy title="A magnifying glass">
          <p>
            You do not read a map by staring at all of it at once. You move a magnifying glass across
            it and look for the same things everywhere: a road, a river, a corner. A{' '}
            <KeyTerm id="convolutional-neural-network">convolutional neural network</KeyTerm> (CNN)
            does this with pictures.
          </p>
        </Analogy>

        <QuickCheck
          question="A 28 × 28 gray picture goes into a fully connected layer of 100 neurons. How many weights (not counting biases)?"
          options={[
            {
              label: '784',
              feedback: 'That is the number of pixels. Every neuron has its own weight for every pixel.',
            },
            {
              label: '78,400',
              correct: true,
              feedback: '28 × 28 = 784 pixels, and 784 × 100 = 78,400 weights. Plus 100 biases.',
            },
            {
              label: '2,800',
              feedback: 'That multiplies one side (28) by 100. The picture has 28 × 28 pixels.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="kernel" title="Slide a small window over it">
        <p>
          The glass in a CNN is a small grid of weights called a{' '}
          <KeyTerm id="kernel">kernel</KeyTerm> (or filter). Here it is 3 × 3. Place it on the
          top-left corner of the picture. Multiply each pixel by the weight on top of it. Add the nine
          results. That is one output number. Move one pixel right and do it again, row after row.
          Press Play.
        </p>

        <KernelPlayground />

        <p>
          This sliding multiply-and-add is called a{' '}
          <KeyTerm id="convolution">convolution</KeyTerm>. The grid of results is a{' '}
          <KeyTerm id="feature-map">feature map</KeyTerm>: it shows <em>where</em> the kernel found
          its pattern. Switch presets and compare:
        </p>
        <ul>
          <li>
            <strong>Edge detectors</strong> subtract one side from the other. Flat areas give 0, so
            only changes in brightness stand out. The sign tells you which side is brighter.
          </li>
          <li>
            <strong>Blur</strong> averages nine pixels (each weight is 1/9), so sharp steps become
            soft.
          </li>
          <li>
            <strong>Sharpen</strong> boosts a pixel that differs from its neighbors. Its results can
            fall below black or above white. An image editor clips them back into range.
          </li>
        </ul>
        <p>
          The number of pixels the window moves each time is the{' '}
          <KeyTerm id="stride">stride</KeyTerm>; here it is 1. The window cannot hang off the edge, so
          the map is 6 × 6, smaller than the picture. Adding a border of zeros, called{' '}
          <KeyTerm id="padding">padding</KeyTerm>, keeps the size at 8 × 8.
        </p>

        <MathReveal
          steps={[
            {
              tex: 'y_{i,j} = \\sum_{a=0}^{2} \\sum_{b=0}^{2} k_{a,b}\\; x_{i+a,\\,j+b} + \\beta',
              explain:
                'x is the picture, k the 3 × 3 kernel, y the feature map. i is the row and j the column of the window. β is a bias, one extra learned number (0 in the widget).',
            },
            {
              tex: '\\text{output width} = \\left\\lfloor \\frac{n + 2p - k}{s} \\right\\rfloor + 1',
              explain:
                'n is the input width, k the kernel width, p the padding, s the stride. The brackets mean “round down”.',
            },
            {
              tex: '\\left\\lfloor \\frac{8 + 0 - 3}{1} \\right\\rfloor + 1 = 6 \\qquad \\left\\lfloor \\frac{8 + 2 - 3}{1} \\right\\rfloor + 1 = 8',
              explain: 'Without padding the 8-wide picture gives a 6-wide map. With one ring of zeros it stays 8.',
            },
          ]}
        >
          <p>In words: line the kernel up with a patch, multiply matching cells, add, and add a bias.</p>
        </MathReveal>

        <Note>
          Mathematicians flip the kernel before sliding it. Deep learning libraries skip the flip but
          keep the name “convolution”. Because the network learns the weights anyway, it makes no
          difference.
        </Note>

        <QuickCheck
          question="With the vertical-edge kernel (−1, 0, 1 on every row), the window’s left column is all 0 and its right column is all 9. What is the output?"
          options={[
            {
              label: '0',
              feedback: 'Zero happens when left and right are equally bright. Here they differ a lot.',
            },
            {
              label: '9',
              feedback: 'That counts one row only. All three rows add up.',
            },
            {
              label: '27',
              correct: true,
              feedback: 'Each row gives (−1 × 0) + (0 × middle) + (1 × 9) = 9. Three rows give 27.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="learned" title="The network writes its own kernels">
        <p>
          You chose those presets. In a CNN nobody does. The kernel values are{' '}
          <KeyTerm id="parameter">parameters</KeyTerm>. They start random and are improved by{' '}
          <LessonLink slug="gradient-descent">gradient descent</LessonLink>, with gradients from{' '}
          <LessonLink slug="backpropagation">backpropagation</LessonLink>. If edges help tell a 7 from
          a 1, the network learns something like an edge detector. A layer has many kernels, so it
          makes many feature maps. Each map is called a <KeyTerm id="channel">channel</KeyTerm>.
        </p>
        <KeyIdea title="One kernel, used everywhere">
          <p>
            The same nine weights are reused at every position. This is{' '}
            <KeyTerm id="weight-sharing">weight sharing</KeyTerm>. A 3 × 3 kernel on a gray picture
            has 10 numbers to learn (9 weights and a bias), whether the picture is 8 pixels wide or
            8,000. And a pattern is found the same way wherever it sits: move the 7, and its marks in
            the feature map move with it.
          </p>
        </KeyIdea>
        <p>
          After each convolution, a CNN usually applies{' '}
          <LessonLink slug="activation-functions">ReLU</LessonLink>: negative numbers become 0.
          Without a bend like this, stacked convolutions would collapse into one bigger convolution.
        </p>

        <QuickCheck
          question="A layer has 20 kernels of size 3 × 3 on a gray picture. How many numbers does it learn, and how does a bigger picture change that?"
          options={[
            {
              label: '200, and a bigger picture does not change it.',
              correct: true,
              feedback: 'Each kernel has 9 weights and 1 bias. 20 × 10 = 200. The same kernels slide further.',
            },
            {
              label: '200, and a picture twice as wide needs four times as many.',
              feedback:
                'The work grows about four times, but the learned numbers do not: the same kernels are reused.',
            },
            {
              label: '20, one per kernel.',
              feedback: 'Each kernel is a grid of 9 weights plus a bias, not a single number.',
            },
          ]}
        />
      </LessonSection>

      <LessonSection id="pooling" title="Pooling: shrink, keep what matters">
        <p>
          A feature map says where a pattern is. Often “roughly here” is enough.{' '}
          <KeyTerm id="pooling">Pooling</KeyTerm> cuts the map into small blocks and replaces each
          block with one number. <strong>Max pooling</strong> 2 × 2 keeps the largest of four numbers.
          Width and height halve, so later layers have a quarter as much to read. Pooling has no
          weights.
        </p>

        <PoolingDemo />

        <p>
          A small shift can leave some pooled numbers the same while others change. So pooling
          makes a network somewhat tolerant of small moves. It does not make it immune. The price is
          that the exact position is thrown away.
        </p>

        <QuickCheck
          question="A 2 × 2 block holds 1, 7, 0 and 4. What does max pooling output?"
          options={[
            { label: '3', feedback: 'That is the average: (1 + 7 + 0 + 4) / 4. It is called average pooling.' },
            { label: '7', correct: true, feedback: 'Max pooling keeps only the largest number in the block.' },
            { label: '12', feedback: 'That is the sum. Max pooling picks one number instead of adding.' },
          ]}
        />
      </LessonSection>

      <LessonSection id="stack" title="Stack it: from edges to digits">
        <p>
          A CNN repeats the pattern: convolution, ReLU, pooling. The second convolution reads the
          feature maps of the first, so it can combine edges into corners and curves. Because of
          pooling, each of its numbers also covers a wider patch of the original picture. That patch
          is its <KeyTerm id="receptive-field">receptive field</KeyTerm>. At the end, an ordinary
          fully connected (“dense”) layer turns the features into one score per digit. The highest
          score wins.
        </p>

        <LayerStack />

        <p>
          With 8 kernels first, the whole network learns 5,258 numbers. The fully connected layer of
          100 neurons from the start needed 78,500 numbers for its first layer alone. In trained
          CNNs, early layers tend to respond to edges and colors, and later layers to larger parts
          such as eyes or wheels. That is a useful tendency, not a rule you can count on for every
          kernel.
        </p>
        <Note>
          Real image networks are deeper and often add batch normalization or dropout, which help
          deep networks train. They are still built from the steps you just tried.
        </Note>

        <QuickCheck
          question="Why can a second convolution layer react to shapes bigger than 3 × 3 pixels?"
          options={[
            {
              label: 'Its kernels are secretly larger.',
              feedback: 'They are still 3 × 3. What changed is what they are looking at.',
            },
            {
              label: 'Each number it reads already summarizes a patch of the picture.',
              correct: true,
              feedback:
                'Right. Earlier convolution and pooling packed a patch of pixels into each number, so 3 × 3 of them cover a wider area.',
            },
            {
              label: 'The dense layer sends the picture back to it.',
              feedback: 'Information flows forward, from the picture to the scores.',
            },
          ]}
        />
      </LessonSection>
    </LessonLayout>
  )
}
