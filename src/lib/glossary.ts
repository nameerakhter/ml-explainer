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
  'auc': {
    term: 'AUC (area under the curve)',
    definition:
      'The area under the ROC curve. It is the chance that a random positive example scores higher than a random negative one: 1 is perfect, 0.5 is guessing.',
    lesson: 'classification-metrics',
  },
  bias: {
    term: 'Bias (intercept)',
    definition:
      'A number the model adds at the end. It shifts the prediction up or down without changing the slope.',
    lesson: 'models-as-functions',
    aliases: ['intercept', 'b'],
  },
  'bias-variance-tradeoff': {
    term: 'Bias–variance tradeoff',
    definition:
      'Making a model more flexible lowers bias but raises variance. The best model balances the two.',
    lesson: 'bias-variance',
  },
  classification: {
    term: 'Classification',
    definition: 'Predicting a category, such as spam or not spam.',
    lesson: 'logistic-regression',
  },
  'confusion-matrix': {
    term: 'Confusion matrix',
    definition:
      'A table that counts a classifier’s right and wrong calls: true positives, false positives, false negatives and true negatives.',
    lesson: 'classification-metrics',
  },
  'cross-validation': {
    term: 'Cross-validation',
    definition:
      'Grading a model by splitting the data into k folds, holding out each fold in turn, and averaging the k grades.',
    lesson: 'cross-validation',
  },
  'data-leakage': {
    term: 'Data leakage',
    definition:
      'When information from the test set (or the future) sneaks into training, so test scores look better than real-world results.',
    lesson: 'train-test-split',
  },
  'decision-boundary': {
    term: 'Decision boundary',
    definition:
      'The line or surface where a classifier switches from one answer to the other.',
    lesson: 'logistic-regression',
  },
  degree: {
    term: 'Degree',
    definition:
      'The highest power in a polynomial. A higher degree lets the curve bend more times.',
    lesson: 'overfitting',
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
  'feature-scaling': {
    term: 'Feature scaling',
    definition:
      'Rewriting each feature on a common scale before training, so no feature dominates just because its numbers are bigger.',
    lesson: 'feature-scaling',
  },
  'feature-selection': {
    term: 'Feature selection',
    definition:
      'Keeping only some features, for example by setting the other weights to exactly zero.',
    lesson: 'regularization',
  },
  fold: {
    term: 'Fold',
    definition:
      'One of the k groups of rows in cross-validation. In each round, one fold is held out for grading.',
    lesson: 'cross-validation',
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
  hyperparameter: {
    term: 'Hyperparameter',
    definition:
      'A setting you choose before training, such as the learning rate. The model does not learn it.',
    lesson: 'gradient-descent',
  },
  'irreducible-noise': {
    term: 'Irreducible noise',
    definition:
      'The part of the error that comes from luck in the data itself. No model can remove it.',
    lesson: 'bias-variance',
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
  'min-max-scaling': {
    term: 'Min–max scaling',
    definition:
      'Scaling a feature so its smallest value becomes 0 and its largest becomes 1.',
    lesson: 'feature-scaling',
  },
  model: {
    term: 'Model',
    definition:
      'A function with adjustable knobs (parameters) that turns inputs into a prediction.',
    lesson: 'models-as-functions',
  },
  'model-bias': {
    term: 'Bias (in error)',
    definition:
      'How far the average prediction (over many possible training sets) is from the truth. High bias means the model is systematically wrong.',
    lesson: 'bias-variance',
  },
  mse: {
    term: 'Mean squared error (MSE)',
    definition:
      'The average of the squared misses. Squaring makes big misses count much more than small ones.',
    lesson: 'loss-functions',
    aliases: ['MSE'],
  },
  noise: {
    term: 'Noise',
    definition:
      'Random variation in the data that does not repeat, such as a one-off festival boosting sales.',
    lesson: 'overfitting',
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
  'penalty-strength': {
    term: 'Penalty strength (λ)',
    definition:
      'How strongly large weights are penalized. λ = 0 means no penalty; a huge λ forces all weights towards zero.',
    lesson: 'regularization',
  },
  'perceptron-learning-rule': {
    term: 'Perceptron learning rule',
    definition:
      'A training recipe for one neuron: when it gets an example wrong, nudge the weights and bias toward the right answer.',
    lesson: 'perceptron',
  },
  polynomial: {
    term: 'Polynomial',
    definition:
      'A curve built from powers of the input: 1, x, x², x³, … The highest power is its degree.',
    lesson: 'overfitting',
  },
  'precision': {
    term: 'Precision',
    definition:
      'Of the examples the model flags as positive, the share that really are positive.',
    lesson: 'classification-metrics',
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
  'recall': {
    term: 'Recall',
    definition:
      'Of the examples that really are positive, the share the model catches.',
    lesson: 'classification-metrics',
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
  'roc-curve': {
    term: 'ROC curve',
    definition:
      'A plot of recall against the false-alarm rate, with one point for every possible threshold.',
    lesson: 'classification-metrics',
  },
  sigmoid: {
    term: 'Sigmoid',
    definition:
      'An S-shaped function that squashes any number into the range 0 to 1, so it reads as a probability.',
    lesson: 'logistic-regression',
  },
  'standardization': {
    term: 'Standardization',
    definition:
      'Scaling a feature so it has mean 0 and standard deviation 1: subtract the mean, then divide by the standard deviation.',
    lesson: 'feature-scaling',
  },
  'step-function': {
    term: 'Step function',
    definition:
      'A function that outputs 1 when its input is 0 or more, and 0 otherwise. It makes a hard yes-or-no call.',
    lesson: 'perceptron',
    aliases: ['threshold', 'heaviside'],
  },
  stratify: {
    term: 'Stratify',
    definition:
      'Splitting so that each group (here: cold, mild and hot days) appears in the same share in every part.',
    lesson: 'train-test-split',
  },
  'support-vector': {
    term: 'Support vector',
    definition:
      'A training point that sits on the edge of the margin. Only these points decide where an SVM draws its line.',
    lesson: 'support-vector-machines',
  },
  'test-error': {
    term: 'Test error',
    definition:
      'Error measured on the test set. It estimates how the model will do on new data.',
    lesson: 'train-test-split',
  },
  'test-set': {
    term: 'Test set',
    definition:
      'Examples hidden from the model during training, used once at the end to check how well it works on new data.',
    lesson: 'train-test-split',
  },
  'threshold': {
    term: 'Threshold',
    definition:
      'The score above which a classifier says “positive”. Moving it trades false alarms for misses.',
    lesson: 'classification-metrics',
  },
  'training-error': {
    term: 'Training error',
    definition:
      'Error measured on the training set. It shows how well the model fits what it has already seen.',
    lesson: 'train-test-split',
  },
  'training-set': {
    term: 'Training set',
    definition: 'The examples the model learns from.',
    lesson: 'train-test-split',
  },
  'typical-miss': {
    term: 'Typical miss (RMSE)',
    definition:
      'Roughly how far off a model is on a typical example. It is the square root of the average squared miss, and its short name is RMSE.',
    lesson: 'train-test-split',
  },
  underfitting: {
    term: 'Underfitting',
    definition:
      'When a model is too simple to capture the pattern, so it is wrong even on its training data.',
    lesson: 'overfitting',
  },
  'validation-set': {
    term: 'Validation set',
    definition:
      'Examples held out from training and used to compare models or settings. The final grade still comes from a separate test set.',
    lesson: 'train-test-split',
  },
  variance: {
    term: 'Variance (in error)',
    definition:
      'How much the predictions change when the model is trained on a different sample of data. High variance means the model depends a lot on luck.',
    lesson: 'bias-variance',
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
