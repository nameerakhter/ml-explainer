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
  'automatic-differentiation': {
    term: 'Automatic differentiation',
    definition:
      'Software that records the steps of a calculation as it runs, then applies the chain rule to get every gradient for you. PyTorch, JAX and TensorFlow all do this.',
    lesson: 'backpropagation',
    aliases: ['autodiff', 'autograd'],
  },
  backpropagation: {
    term: 'Backpropagation',
    definition:
      'A way to get the gradient of every weight in a network in one backward sweep. It passes blame from the loss back through each step, multiplying local slopes.',
    lesson: 'backpropagation',
    aliases: ['backprop', 'backward pass'],
  },
  bias: {
    term: 'Bias (intercept)',
    definition:
      'A number the model adds at the end. It shifts the prediction up or down without changing the slope.',
    lesson: 'models-as-functions',
    aliases: ['intercept', 'b'],
  },
  'chain-rule': {
    term: 'Chain rule',
    definition:
      'The rule from calculus that rates of change along a chain multiply. If A changes 3 times as fast as B, and B 2 times as fast as C, A changes 6 times as fast as C.',
    lesson: 'backpropagation',
  },
  classification: {
    term: 'Classification',
    definition: 'Predicting a category, such as spam or not spam.',
    lesson: 'logistic-regression',
  },
  'computational-graph': {
    term: 'Computational graph',
    definition:
      'A drawing of a calculation as small steps (multiply, add, bend). Each circle holds one number and each arrow shows which numbers feed the next step.',
    lesson: 'backpropagation',
    aliases: ['compute graph'],
  },
  'dead-neuron': {
    term: 'Dead neuron',
    definition:
      'A ReLU neuron whose input is always negative, so it outputs 0 and has slope 0. It gets no learning signal and stays stuck.',
    lesson: 'activation-functions',
    aliases: ['dead relu'],
  },
  'decision-boundary': {
    term: 'Decision boundary',
    definition:
      'The line or surface where a classifier switches from one answer to the other.',
    lesson: 'logistic-regression',
  },
  derivative: {
    term: 'Derivative (slope)',
    definition:
      'How fast a value changes when you nudge its input a little. Its sign tells you which way is uphill.',
    lesson: 'slopes-and-derivatives',
    aliases: ['slope'],
  },
  epoch: {
    term: 'Epoch',
    definition:
      'One full pass of the training algorithm over every example in the training set.',
    lesson: 'stochastic-gradient-descent',
  },
  feature: {
    term: 'Feature',
    definition:
      'One measurable input to a model, such as the size of a house in square feet.',
    lesson: 'data-and-features',
  },
  'forward-pass': {
    term: 'Forward pass',
    definition:
      'Running an input through the network layer by layer, from the inputs to the output, to get a prediction.',
    lesson: 'multilayer-perceptron',
  },
  gradient: {
    term: 'Gradient',
    definition:
      'The list of slopes of the loss for every knob of the model. It points uphill, so training steps the other way.',
    lesson: 'gradient-descent',
  },
  'gradient-check': {
    term: 'Gradient check',
    definition:
      'A test for backprop code: nudge one weight by a tiny amount and see if the loss changes by about gradient × nudge.',
    lesson: 'backpropagation',
    aliases: ['numerical gradient check'],
  },
  'gradient-descent': {
    term: 'Gradient descent',
    definition:
      'A way to train a model: measure the slope of the loss, take a small step downhill, repeat.',
    lesson: 'gradient-descent',
  },
  'hidden-layer': {
    term: 'Hidden layer',
    definition:
      'A layer of neurons between the inputs and the output. Each of its neurons draws its own line, and the next layer combines them.',
    lesson: 'multilayer-perceptron',
  },
  'hidden-neuron': {
    term: 'Hidden neuron',
    definition:
      'A neuron between the input and the output of a network. Its result goes to the next layer, not to the user.',
    lesson: 'activation-functions',
    aliases: ['hidden unit'],
  },
  hyperparameter: {
    term: 'Hyperparameter',
    definition:
      'A setting you choose before training, such as the learning rate. The model does not learn it.',
    lesson: 'gradient-descent',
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
  'local-minimum': {
    term: 'Local minimum',
    definition:
      'A valley in the loss that is not the deepest one. Gradient descent can get stuck there because every step from it goes uphill.',
    lesson: 'multilayer-perceptron',
    aliases: ['local minima'],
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
  'multilayer-perceptron': {
    term: 'Multilayer perceptron (MLP)',
    definition:
      'A network built from layers of neurons: the inputs feed a hidden layer, and the last layer gives the answer.',
    lesson: 'multilayer-perceptron',
    aliases: ['MLP', 'multi-layer perceptron'],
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
  'universal-approximation': {
    term: 'Universal approximation theorem',
    definition:
      'A proof that one hidden layer can match almost any smooth function if it has enough neurons. It does not say how to find the weights.',
    lesson: 'multilayer-perceptron',
    aliases: ['universal approximation'],
  },
  'vanishing-gradients': {
    term: 'Vanishing gradients',
    definition:
      'The learning signal shrinks as it travels back through many layers, so the first layers barely learn. Small activation slopes multiplied together cause it.',
    lesson: 'activation-functions',
    aliases: ['vanishing gradient'],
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
