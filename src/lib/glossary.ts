/**
 * Every key term, in beginner words. `KeyTerm` and the /glossary page read from here.
 *
 * Lesson threads: add terms you introduce. Keep entries alphabetical by id,
 * definitions to 1–2 short sentences, and point `lesson` at the lesson that teaches it.
 */

export type GlossaryEntry = {
  term: string
  definition: string
  /** Slug of the lesson that explains this term in depth. */
  lesson?: string
  /** Other ways people write this term. Used by search. */
  aliases?: readonly string[]
}

export const GLOSSARY = {
  accuracy: {
    term: 'Accuracy',
    definition:
      'The share of predictions a model gets right. It can mislead when one class is much more common than the other.',
    lesson: 'classification-metrics',
  },
  'activation-function': {
    term: 'Activation function',
    definition:
      'The function a neuron applies to its weighted sum before it passes the result on. A smooth bend here is what lets networks learn curved patterns.',
    lesson: 'activation-functions',
  },
  'artificial-neuron': {
    term: 'Artificial neuron',
    definition:
      'A tiny calculation: multiply each input by a weight, add a bias, and pass the sum through a function to get one output.',
    lesson: 'perceptron',
    aliases: ['neuron', 'perceptron'],
  },
  bias: {
    term: 'Bias (intercept)',
    definition:
      'A number the model adds at the end. It shifts the prediction up or down without changing the slope.',
    lesson: 'models-as-functions',
    aliases: ['intercept', 'b'],
  },
  'border-point': {
    term: 'Border point',
    definition:
      "In DBSCAN, a point that is not core itself but lies within eps of a core point. It joins that core point's cluster.",
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  centroid: {
    term: 'Centroid',
    definition:
      'The center of a cluster: the average position of all points in it. In k-means, each cluster is represented by its centroid.',
    lesson: 'k-means',
  },
  classification: {
    term: 'Classification',
    definition: 'Predicting a category, such as spam or not spam.',
    lesson: 'logistic-regression',
  },
  cluster: {
    term: 'Cluster',
    definition:
      'A group of data points that are closer to each other than to points in other groups.',
    lesson: 'k-means',
  },
  'core-point': {
    term: 'Core point',
    definition:
      'In DBSCAN, a point with at least minPts points (itself included) within distance eps.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  dbscan: {
    term: 'DBSCAN',
    definition:
      'Density-Based Spatial Clustering of Applications with Noise. It grows clusters from points that have many close neighbors, and marks isolated points as noise.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  'decision-boundary': {
    term: 'Decision boundary',
    definition:
      'The line or surface where a classifier switches from one answer to the other.',
    lesson: 'logistic-regression',
  },
  dendrogram: {
    term: 'Dendrogram',
    definition:
      'A tree diagram that shows every merge in hierarchical clustering. The height of each join is the distance at which the two groups merged.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  derivative: {
    term: 'Derivative (slope)',
    definition:
      'How fast a value changes when you nudge its input a little. Its sign tells you which way is uphill.',
    lesson: 'slopes-and-derivatives',
    aliases: ['slope'],
  },
  'dimensionality-reduction': {
    term: 'Dimensionality reduction',
    definition:
      'Turning data with many features into data with fewer features, while keeping as much of the useful information as possible.',
    lesson: 'pca',
  },
  elbow: {
    term: 'Elbow',
    definition:
      'The point on a plot of inertia against k where the curve bends and flattens. Adding groups past it helps much less.',
    lesson: 'k-means',
  },
  epoch: {
    term: 'Epoch',
    definition:
      'One full pass of the training algorithm over every example in the training set.',
    lesson: 'stochastic-gradient-descent',
  },
  'explained-variance-ratio': {
    term: 'Explained variance ratio',
    definition:
      'The share of the total variance that one principal component holds: its eigenvalue divided by the sum of all eigenvalues.',
    lesson: 'pca',
  },
  feature: {
    term: 'Feature',
    definition:
      'One measurable input to a model, such as the size of a house in square feet.',
    lesson: 'data-and-features',
  },
  gradient: {
    term: 'Gradient',
    definition:
      'The list of slopes of the loss for every knob of the model. It points uphill, so training steps the other way.',
    lesson: 'gradient-descent',
  },
  'gradient-descent': {
    term: 'Gradient descent',
    definition:
      'A way to train a model: measure the slope of the loss, take a small step downhill, repeat.',
    lesson: 'gradient-descent',
  },
  'hierarchical-clustering': {
    term: 'Hierarchical clustering',
    definition:
      'Clustering that builds a tree of nested groups. The common bottom-up version starts with every point alone and repeatedly merges the two closest groups.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  hyperparameter: {
    term: 'Hyperparameter',
    definition:
      'A setting you choose before training, such as the learning rate. The model does not learn it.',
    lesson: 'gradient-descent',
  },
  inertia: {
    term: 'Inertia',
    definition:
      'The sum of squared distances from every point to the centroid of its cluster. Lower means tighter clusters.',
    lesson: 'k-means',
    aliases: ['within-cluster sum of squares'],
  },
  'k-means-plus-plus': {
    term: 'k-means++',
    definition:
      'A way to choose starting centroids for k-means. Each next centroid is picked at random, with far-away points much more likely to be picked.',
    lesson: 'k-means',
    aliases: ['kmeans++'],
  },
  label: {
    term: 'Label',
    definition:
      'The correct answer for one example, such as the price a house really sold for.',
    lesson: 'data-and-features',
    aliases: ['target'],
  },
  'learning-rate': {
    term: 'Learning rate',
    definition:
      'How big each downhill step is. Too small is slow; too big overshoots and can blow up.',
    lesson: 'gradient-descent',
  },
  linkage: {
    term: 'Linkage',
    definition:
      'The rule that hierarchical clustering uses to measure the distance between two groups, such as the closest pair (single), the farthest pair (complete), or the average of all pairs.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  loss: {
    term: 'Loss',
    definition:
      'One number that says how wrong the model is. Training tries to make it small.',
    lesson: 'loss-functions',
    aliases: ['cost', 'error'],
  },
  'machine-learning': {
    term: 'Machine learning',
    definition:
      'Getting a computer to find a rule from examples, instead of a person writing the rule by hand.',
    lesson: 'what-is-ml',
    aliases: ['ML'],
  },
  model: {
    term: 'Model',
    definition:
      'A function with adjustable knobs (parameters) that turns inputs into a prediction.',
    lesson: 'models-as-functions',
  },
  mse: {
    term: 'Mean squared error (MSE)',
    definition:
      'The average of the squared misses. Squaring makes big misses count much more than small ones.',
    lesson: 'loss-functions',
    aliases: ['MSE'],
  },
  'noise-point': {
    term: 'Noise point',
    definition:
      'In DBSCAN, a point that is neither core nor within eps of any core point. It belongs to no cluster.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  overfitting: {
    term: 'Overfitting',
    definition:
      'When a model memorizes its training data, noise included, and does worse on new data.',
    lesson: 'overfitting',
  },
  parameter: {
    term: 'Parameter',
    definition:
      'A knob inside the model that training adjusts, such as a weight or a bias.',
    lesson: 'models-as-functions',
  },
  'perceptron-learning-rule': {
    term: 'Perceptron learning rule',
    definition:
      'A training recipe for one neuron: when it gets an example wrong, nudge the weights and bias toward the right answer.',
    lesson: 'perceptron',
  },
  prediction: {
    term: 'Prediction',
    definition: 'The output of a model for one input.',
    lesson: 'what-is-ml',
  },
  'principal-component': {
    term: 'Principal component',
    definition:
      'A direction in feature space found by PCA. The first one has the most variance; each next one has the most variance left while staying at a right angle to the ones before.',
    lesson: 'pca',
  },
  probability: {
    term: 'Probability',
    definition:
      'A number from 0 to 1 that says how likely something is. 0.9 means "9 times out of 10".',
    lesson: 'logistic-regression',
  },
  regression: {
    term: 'Regression',
    definition: 'Predicting a number, such as a price or a temperature.',
    lesson: 'linear-regression',
  },
  regularization: {
    term: 'Regularization',
    definition:
      'A penalty that keeps a model simple on purpose, so it generalizes better.',
    lesson: 'regularization',
  },
  residual: {
    term: 'Residual',
    definition:
      'The gap between the true value and the prediction for one example.',
    lesson: 'linear-regression',
  },
  sigmoid: {
    term: 'Sigmoid',
    definition:
      'An S-shaped function that squashes any number into the range 0 to 1, so it reads as a probability.',
    lesson: 'logistic-regression',
  },
    'step-function': {
    term: 'Step function',
    definition:
      'A function that outputs 1 when its input is 0 or more, and 0 otherwise. It makes a hard yes-or-no call.',
    lesson: 'perceptron',
    aliases: ['threshold', 'heaviside'],
  },
  'supervised-learning': {
    term: 'Supervised learning',
    definition:
      'Learning from examples that come with the right answer (a label), so the model can learn to predict that answer.',
    lesson: 'what-is-ml',
  },
  'support-vector': {
    term: 'Support vector',
    definition:
      'A training point that sits on the edge of the margin. Only these points decide where an SVM draws its line.',
    lesson: 'support-vector-machines',
  },
  'test-set': {
    term: 'Test set',
    definition:
      'Examples hidden from the model during training, used once at the end to check how well it works on new data.',
    lesson: 'train-test-split',
  },
  'training-set': {
    term: 'Training set',
    definition: 'The examples the model learns from.',
    lesson: 'train-test-split',
  },
  underfitting: {
    term: 'Underfitting',
    definition:
      'When a model is too simple to capture the pattern, so it is wrong even on its training data.',
    lesson: 'overfitting',
  },
  'unsupervised-learning': {
    term: 'Unsupervised learning',
    definition:
      'Learning from data with no labels. The goal is to find structure, such as groups or main directions, in the data itself.',
    lesson: 'k-means',
  },
  variance: {
    term: 'Variance',
    definition:
      'The average squared distance of the values from their mean. A large variance means the values are spread out.',
    lesson: 'pca',
  },
  weight: {
    term: 'Weight',
    definition:
      'A number that says how much one input matters. In a line, the weight is the slope.',
    lesson: 'models-as-functions',
    aliases: ['w', 'coefficient'],
  },
  xor: {
    term: 'XOR (exclusive or)',
    definition:
      'A pattern that is true when exactly one of two inputs is on. One straight line cannot separate its cases.',
    lesson: 'multilayer-perceptron',
  },
} as const satisfies Record<string, GlossaryEntry>

export type GlossaryId = keyof typeof GLOSSARY

export function getGlossaryEntry(id: GlossaryId): GlossaryEntry {
  return GLOSSARY[id]
}

/** All entries sorted A→Z by term, for the glossary page and search. */
export const GLOSSARY_ENTRIES: (GlossaryEntry & { id: GlossaryId })[] = (
  Object.keys(GLOSSARY) as GlossaryId[]
)
  .map((id) => ({ id, ...(GLOSSARY[id] as GlossaryEntry) }))
  .sort((a, b) => a.term.localeCompare(b.term))
