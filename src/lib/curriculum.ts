/**
 * Single source of truth for the learning path.
 * The shell, home page, search, prev/next links and progress all read from here.
 * Lesson threads: flip `status` to 'live' when your lesson route ships. Keep order stable.
 */

export type LessonStatus = 'live' | 'planned'

export type Lesson = {
  slug: string
  title: string
  /** Beginner-facing question the lesson answers. Shown on the home map. */
  question: string
  minutes: number
  status: LessonStatus
  /** Slugs the reader should know first. */
  prerequisites: string[]
}

export type Track = {
  id: string
  title: string
  description: string
  wave: 1 | 2 | 3
  lessons: Lesson[]
}

export const CURRICULUM: Track[] = [
  {
    id: 'start-here',
    title: 'Start here: how machines learn',
    description:
      'No experience needed. What machine learning is, and how a model gets better by rolling downhill.',
    wave: 1,
    lessons: [
      {
        slug: 'what-is-ml',
        title: 'What is machine learning?',
        question: 'How can a computer learn from examples instead of rules?',
        minutes: 10,
        status: 'planned',
        prerequisites: [],
      },
      {
        slug: 'data-and-features',
        title: 'Data, features & labels',
        question: 'How do we turn the real world into numbers?',
        minutes: 10,
        status: 'planned',
        prerequisites: ['what-is-ml'],
      },
      {
        slug: 'models-as-functions',
        title: 'Models are functions with knobs',
        question: 'What exactly is a "model"?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['data-and-features'],
      },
      {
        slug: 'loss-functions',
        title: 'Measuring mistakes: loss',
        question: 'How does a model know it is wrong?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['models-as-functions'],
      },
      {
        slug: 'slopes-and-derivatives',
        title: 'Slopes: which way is downhill?',
        question: 'How do we know which way to turn the knobs?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['loss-functions'],
      },
      {
        slug: 'gradient-descent',
        title: 'Gradient descent',
        question: 'How does a model improve itself, one small step at a time?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['slopes-and-derivatives'],
      },
      {
        slug: 'stochastic-gradient-descent',
        title: 'Stochastic & mini-batch gradient descent',
        question: 'How do we learn from millions of examples quickly?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['gradient-descent'],
      },
    ],
  },
  {
    id: 'supervised',
    title: 'Predicting things: supervised learning',
    description:
      'Classic algorithms that learn from labeled examples to predict numbers and categories.',
    wave: 1,
    lessons: [
      {
        slug: 'linear-regression',
        title: 'Linear regression',
        question: 'How do apps predict a number, like a house price?',
        minutes: 20,
        status: 'live',
        prerequisites: ['gradient-descent'],
      },
      {
        slug: 'polynomial-regression',
        title: 'Curves & feature engineering',
        question: 'What if the data is not a straight line?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['linear-regression'],
      },
      {
        slug: 'logistic-regression',
        title: 'Logistic regression',
        question: 'How does an app decide yes or no, like spam or not spam?',
        minutes: 20,
        status: 'live',
        prerequisites: ['linear-regression'],
      },
      {
        slug: 'k-nearest-neighbors',
        title: 'k-nearest neighbors',
        question: 'Can we predict by asking similar examples?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['data-and-features'],
      },
      {
        slug: 'naive-bayes',
        title: 'Naive Bayes',
        question: 'How do probabilities help sort email?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['logistic-regression'],
      },
      {
        slug: 'decision-trees',
        title: 'Decision trees',
        question: 'Can a model play 20 questions?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['data-and-features'],
      },
      {
        slug: 'random-forests',
        title: 'Random forests',
        question: 'Why are many trees smarter than one?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['decision-trees'],
      },
      {
        slug: 'gradient-boosting',
        title: 'Gradient boosting',
        question: 'What if each new tree fixes the last one’s mistakes?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['decision-trees', 'gradient-descent'],
      },
      {
        slug: 'support-vector-machines',
        title: 'Support vector machines',
        question: 'What is the widest street between two groups?',
        minutes: 20,
        status: 'live',
        prerequisites: ['logistic-regression'],
      },
    ],
  },
  {
    id: 'generalization',
    title: 'Will it work on new data?',
    description:
      'How to tell if a model really learned, or only memorized — and how to fix it.',
    wave: 1,
    lessons: [
      {
        slug: 'train-test-split',
        title: 'Train, validation & test sets',
        question: 'Why must we hide some data from the model?',
        minutes: 10,
        status: 'planned',
        prerequisites: ['linear-regression'],
      },
      {
        slug: 'overfitting',
        title: 'Overfitting & underfitting',
        question: 'Can a model be too good at its homework?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['train-test-split', 'polynomial-regression'],
      },
      {
        slug: 'bias-variance',
        title: 'The bias–variance tradeoff',
        question: 'Why is there always a sweet spot?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['overfitting'],
      },
      {
        slug: 'regularization',
        title: 'Regularization (L1 & L2)',
        question: 'How do we keep a model simple on purpose?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['overfitting'],
      },
      {
        slug: 'cross-validation',
        title: 'Cross-validation',
        question: 'How do we get a fair grade from little data?',
        minutes: 10,
        status: 'planned',
        prerequisites: ['train-test-split'],
      },
      {
        slug: 'classification-metrics',
        title: 'Confusion matrix, precision, recall & ROC',
        question: 'Is 99% accuracy always good?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['logistic-regression'],
      },
      {
        slug: 'feature-scaling',
        title: 'Feature scaling & normalization',
        question: 'Why does the unit of a feature matter?',
        minutes: 10,
        status: 'planned',
        prerequisites: ['gradient-descent', 'k-nearest-neighbors'],
      },
    ],
  },
  {
    id: 'unsupervised',
    title: 'Finding structure: unsupervised learning',
    description: 'Finding groups and patterns when nobody gives you the answers.',
    wave: 1,
    lessons: [
      {
        slug: 'k-means',
        title: 'k-means clustering',
        question: 'How can a computer find groups on its own?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['data-and-features'],
      },
      {
        slug: 'hierarchical-clustering-and-dbscan',
        title: 'Hierarchical clustering & DBSCAN',
        question: 'What if groups are not round, or we do not know how many?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['k-means'],
      },
      {
        slug: 'pca',
        title: 'Principal component analysis (PCA)',
        question: 'How do we squash many features into a few?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['feature-scaling'],
      },
    ],
  },
  {
    id: 'neural-networks',
    title: 'Neural networks',
    description:
      'From one artificial neuron to deep networks, and how they learn with backpropagation.',
    wave: 1,
    lessons: [
      {
        slug: 'perceptron',
        title: 'The artificial neuron',
        question: 'What is a neuron, in math?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['logistic-regression'],
      },
      {
        slug: 'activation-functions',
        title: 'Activation functions',
        question: 'Why do networks need a bend?',
        minutes: 10,
        status: 'planned',
        prerequisites: ['perceptron'],
      },
      {
        slug: 'multilayer-perceptron',
        title: 'Layers & the XOR problem',
        question: 'What can many neurons do that one cannot?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['activation-functions'],
      },
      {
        slug: 'backpropagation',
        title: 'Backpropagation & the chain rule',
        question: 'How does blame flow backwards through a network?',
        minutes: 20,
        status: 'planned',
        prerequisites: ['multilayer-perceptron', 'gradient-descent'],
      },
      {
        slug: 'optimizers',
        title: 'Momentum, RMSProp & Adam',
        question: 'Can we roll downhill smarter?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['stochastic-gradient-descent'],
      },
      {
        slug: 'training-deep-networks',
        title: 'Initialization, batch norm & dropout',
        question: 'What makes deep networks train well?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['backpropagation'],
      },
    ],
  },
  {
    id: 'deep-learning',
    title: 'Deep learning architectures',
    description: 'Networks built for images, sequences and language.',
    wave: 2,
    lessons: [
      {
        slug: 'convolutional-networks',
        title: 'Convolutional neural networks',
        question: 'How does a network see images?',
        minutes: 20,
        status: 'planned',
        prerequisites: ['training-deep-networks'],
      },
      {
        slug: 'recurrent-networks',
        title: 'Recurrent neural networks',
        question: 'How does a network remember what came before?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['training-deep-networks'],
      },
      {
        slug: 'embeddings',
        title: 'Embeddings',
        question: 'How do words become numbers with meaning?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['multilayer-perceptron'],
      },
      {
        slug: 'attention',
        title: 'Attention',
        question: 'How does a model decide what to focus on?',
        minutes: 20,
        status: 'planned',
        prerequisites: ['embeddings'],
      },
      {
        slug: 'transformers',
        title: 'Transformers',
        question: 'How do models like GPT work?',
        minutes: 25,
        status: 'planned',
        prerequisites: ['attention'],
      },
    ],
  },
  {
    id: 'beyond',
    title: 'Generative models & beyond',
    description: 'Models that create, map high dimensions, and learn by trial and error.',
    wave: 3,
    lessons: [
      {
        slug: 'autoencoders',
        title: 'Autoencoders & VAEs',
        question: 'Can a network learn to compress and recreate?',
        minutes: 15,
        status: 'planned',
        prerequisites: ['training-deep-networks'],
      },
      {
        slug: 'diffusion-models',
        title: 'Diffusion models',
        question: 'How do models turn noise into pictures?',
        minutes: 20,
        status: 'planned',
        prerequisites: ['autoencoders'],
      },
      {
        slug: 't-sne-and-umap',
        title: 't-SNE & UMAP',
        question: 'How do we draw a map of high-dimensional data?',
        minutes: 12,
        status: 'planned',
        prerequisites: ['pca'],
      },
      {
        slug: 'reinforcement-learning',
        title: 'Reinforcement learning',
        question: 'How does an agent learn by trial and error?',
        minutes: 20,
        status: 'planned',
        prerequisites: ['gradient-descent'],
      },
    ],
  },
]

export const ALL_LESSONS: (Lesson & { trackId: string })[] = CURRICULUM.flatMap(
  (track) => track.lessons.map((lesson) => ({ ...lesson, trackId: track.id })),
)

export function getLesson(slug: string) {
  return ALL_LESSONS.find((lesson) => lesson.slug === slug)
}

export function getTrack(id: string) {
  return CURRICULUM.find((track) => track.id === id)
}

/** Previous and next lessons in reading order, across tracks. Planned lessons are skipped. */
export function getAdjacentLessons(slug: string) {
  const live = ALL_LESSONS.filter((lesson) => lesson.status === 'live')
  const index = live.findIndex((lesson) => lesson.slug === slug)
  return {
    prev: index > 0 ? live[index - 1] : undefined,
    next: index >= 0 && index < live.length - 1 ? live[index + 1] : undefined,
  }
}
