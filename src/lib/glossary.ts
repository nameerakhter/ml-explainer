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
  action: {
    term: 'Action',
    definition: 'A choice the agent can make, such as moving left.',
    lesson: 'reinforcement-learning',
  },
  'activation-function': {
    term: 'Activation function',
    definition:
      'The function a neuron applies to its weighted sum before it passes the result on. A smooth bend here is what lets networks learn curved patterns.',
    lesson: 'activation-functions',
  },
  adam: {
    term: 'Adam',
    definition:
      'An optimizer that combines momentum with a per-weight step size. It is the usual first choice for training neural networks.',
    lesson: 'optimizers',
    aliases: ['Adam optimizer', 'adaptive moment estimation'],
  },
  agent: {
    term: 'Agent',
    definition:
      'The learner in reinforcement learning. It observes, acts and receives rewards.',
    lesson: 'reinforcement-learning',
  },
  'artificial-neuron': {
    term: 'Artificial neuron',
    definition:
      'A tiny calculation: multiply each input by a weight, add a bias, and pass the sum through a function to get one output.',
    lesson: 'perceptron',
    aliases: ['neuron', 'perceptron'],
  },
  attention: {
    term: 'Attention',
    definition:
      'A way for each word (or other item) to take a weighted mix of information from the others, giving more weight to the ones that matter to it.',
    lesson: 'attention',
    aliases: ['attention weights'],
  },
  'attention-key': {
    term: 'Key (attention)',
    definition:
      'A small vector that describes what a word offers. Queries are compared with keys to decide where to look.',
    lesson: 'attention',
  },
  'attention-value': {
    term: 'Value (attention)',
    definition:
      'A small vector with the information a word hands over. Attention adds up the values, weighted by the attention shares.',
    lesson: 'attention',
  },
  auc: {
    term: 'AUC (area under the curve)',
    definition:
      'The area under the ROC curve. It is the chance that a random positive example scores higher than a random negative one: 1 is perfect, 0.5 is guessing.',
    lesson: 'classification-metrics',
  },
  autoencoder: {
    term: 'Autoencoder',
    definition:
      'A network trained to output its own input after squeezing it through a narrow middle layer.',
    lesson: 'autoencoders',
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
  'backpropagation-through-time': {
    term: 'Backpropagation through time',
    definition:
      'Backpropagation applied to a recurrent network unrolled step by step, so blame travels from the last step back to the first.',
    lesson: 'recurrent-networks',
  },
  bagging: {
    term: 'Bagging',
    definition:
      'Bootstrap aggregating: train many models on different bootstrap samples and combine them by voting or averaging.',
    lesson: 'random-forests',
  },
  'batch-normalization': {
    term: 'Batch normalization',
    definition:
      'A step inside a network that rescales each layer’s numbers to mean 0 and spread 1 over the current mini-batch, then lets the network stretch and shift them. It keeps signals at a healthy size and makes training steadier.',
    lesson: 'training-deep-networks',
    aliases: ['batch norm', 'batchnorm'],
  },
  'batch-size': {
    term: 'Batch size',
    definition:
      'How many examples the model looks at before each step. Small batches give quick, noisy steps; the full dataset gives slow, smooth ones.',
    lesson: 'stochastic-gradient-descent',
  },
  'bellman-equation': {
    term: 'Bellman equation',
    definition:
      'A rule that writes the value of a move as the reward now plus the discounted value of what comes next.',
    lesson: 'reinforcement-learning',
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
  boosting: {
    term: 'Boosting',
    definition:
      'Building a model as a sum of many small models, added one at a time. Each new one is trained to fix the errors of the sum so far.',
    lesson: 'gradient-boosting',
  },
  'bootstrap-sample': {
    term: 'Bootstrap sample',
    definition:
      'A sample of the same size as the data, drawn at random with replacement. Some examples appear several times, others not at all.',
    lesson: 'random-forests',
  },
  'border-point': {
    term: 'Border point',
    definition:
      "In DBSCAN, a point that is not core itself but lies within eps of a core point. It joins that core point's cluster.",
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  'causal-mask': {
    term: 'Causal mask',
    definition:
      'A rule that stops each word from looking at words that come after it, so the model cannot peek at the answer.',
    lesson: 'transformers',
    aliases: ['mask'],
  },
  centroid: {
    term: 'Centroid',
    definition:
      'The center of a cluster: the average position of all points in it. In k-means, each cluster is represented by its centroid.',
    lesson: 'k-means',
  },
  'chain-rule': {
    term: 'Chain rule',
    definition:
      'The rule from calculus that rates of change along a chain multiply. If A changes 3 times as fast as B, and B 2 times as fast as C, A changes 6 times as fast as C.',
    lesson: 'backpropagation',
  },
  channel: {
    term: 'Channel',
    definition:
      'One grid in a stack of grids, such as the red part of a photo or one feature map.',
    lesson: 'convolutional-networks',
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
  'computational-graph': {
    term: 'Computational graph',
    definition:
      'A drawing of a calculation as small steps (multiply, add, bend). Each circle holds one number and each arrow shows which numbers feed the next step.',
    lesson: 'backpropagation',
    aliases: ['compute graph'],
  },
  'confusion-matrix': {
    term: 'Confusion matrix',
    definition:
      'A table that counts a classifier’s right and wrong calls: true positives, false positives, false negatives and true negatives.',
    lesson: 'classification-metrics',
  },
  convergence: {
    term: 'Convergence',
    definition:
      'Training has converged when more steps no longer change the loss in a useful way.',
    lesson: 'gradient-descent',
    aliases: ['converged'],
  },
  convolution: {
    term: 'Convolution',
    definition:
      'Sliding a small grid of weights over a larger grid, multiplying matching cells and adding them up at each stop.',
    lesson: 'convolutional-networks',
  },
  'convolutional-neural-network': {
    term: 'Convolutional neural network (CNN)',
    definition:
      'A neural network that scans its input with small shared kernels. It is the classic choice for pictures.',
    lesson: 'convolutional-networks',
    aliases: ['CNN', 'ConvNet'],
  },
  'core-point': {
    term: 'Core point',
    definition:
      'In DBSCAN, a point with at least minPts points (itself included) within distance eps.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  'cosine-similarity': {
    term: 'Cosine similarity',
    definition:
      'A score for how alike the directions of two vectors are: 1 is the same direction, 0 is a right angle, −1 is opposite.',
    lesson: 'embeddings',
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
  dataset: {
    term: 'Dataset',
    definition:
      'A table of examples. Each row is one example; each column is one measured thing.',
    lesson: 'data-and-features',
  },
  dbscan: {
    term: 'DBSCAN',
    definition:
      'Density-Based Spatial Clustering of Applications with Noise. It grows clusters from points that have many close neighbors, and marks isolated points as noise.',
    lesson: 'hierarchical-clustering-and-dbscan',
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
  'decision-regions': {
    term: 'Decision regions',
    definition:
      'The areas of the input space that a classifier assigns to each class.',
    lesson: 'k-nearest-neighbors',
  },
  'decision-tree': {
    term: 'Decision tree',
    definition:
      'A model that predicts by asking a sequence of yes/no questions about the features, like a flowchart. A leaf gives the prediction.',
    lesson: 'decision-trees',
  },
  decoder: {
    term: 'Decoder',
    definition:
      'The second half of an autoencoder. It turns a code back into a full item, such as a picture.',
    lesson: 'autoencoders',
  },
  degree: {
    term: 'Degree (of a polynomial)',
    definition:
      'The highest power of the input in a polynomial model. Degree 1 is a line, degree 2 a parabola.',
    lesson: 'polynomial-regression',
  },
  dendrogram: {
    term: 'Dendrogram',
    definition:
      'A tree diagram that shows every merge in hierarchical clustering. The height of each join is the distance at which the two groups merged.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  denoising: {
    term: 'Denoising',
    definition:
      'Removing noise from a noisy input to get closer to the clean original.',
    lesson: 'diffusion-models',
  },
  'denoising-autoencoder': {
    term: 'Denoising autoencoder',
    definition:
      'An autoencoder that gets a damaged input and is trained to output the clean original.',
    lesson: 'autoencoders',
  },
  derivative: {
    term: 'Derivative (slope)',
    definition:
      'How fast a value changes when you nudge its input a little. Its sign tells you which way is uphill.',
    lesson: 'slopes-and-derivatives',
    aliases: ['slope'],
  },
  'diffusion-model': {
    term: 'Diffusion model',
    definition:
      'A model that creates new data by starting from pure noise and removing the noise in many small steps.',
    lesson: 'diffusion-models',
    aliases: ['diffusion', 'denoising diffusion', 'DDPM'],
  },
  'dimensionality-reduction': {
    term: 'Dimensionality reduction',
    definition:
      'Turning data with many features into data with fewer features, while keeping as much of the useful information as possible.',
    lesson: 'pca',
  },
  'discount-factor': {
    term: 'Discount factor (γ)',
    definition:
      'A number from 0 to 1 that says how much a reward one step later is worth now.',
    lesson: 'reinforcement-learning',
  },
  divergence: {
    term: 'Divergence',
    definition:
      'When training gets worse each step instead of better, usually because the learning rate is too big. The loss grows and grows.',
    lesson: 'gradient-descent',
    aliases: ['diverging'],
  },
  'dot-product': {
    term: 'Dot product',
    definition:
      'Multiply two vectors number by number, then add the results. A bigger result means they point more the same way, if their lengths stay the same.',
    lesson: 'attention',
  },
  dropout: {
    term: 'Dropout',
    definition:
      'While training, switch off a random share of hidden neurons at every step, so no neuron can rely on another. At test time all neurons are on.',
    lesson: 'training-deep-networks',
    aliases: ['dropout rate'],
  },
  'early-stopping': {
    term: 'Early stopping',
    definition:
      'Stopping training when the error on held-out data stops improving, before the model starts to overfit.',
    lesson: 'gradient-boosting',
  },
  elbow: {
    term: 'Elbow',
    definition:
      'The point on a plot of inertia against k where the curve bends and flattens. Adding groups past it helps much less.',
    lesson: 'k-means',
  },
  embedding: {
    term: 'Embedding',
    definition:
      'A list of numbers that stands for a word or other item, learned so that similar items get similar lists.',
    lesson: 'embeddings',
  },
  'embedding-matrix': {
    term: 'Embedding matrix',
    definition:
      'A table with one row of numbers for each item in the vocabulary. Looking up a row gives that item its embedding.',
    lesson: 'embeddings',
  },
  encoder: {
    term: 'Encoder',
    definition:
      'The first half of an autoencoder. It turns an input into a short code.',
    lesson: 'autoencoders',
  },
  entropy: {
    term: 'Entropy',
    definition:
      'Roughly, the average number of yes/no questions needed to learn the label of a pick from the group. 0 means the group is pure.',
    lesson: 'decision-trees',
  },
  environment: {
    term: 'Environment',
    definition:
      'The world the agent acts in. It returns a new state and a reward after each action.',
    lesson: 'reinforcement-learning',
  },
  episode: {
    term: 'Episode',
    definition: 'One full try, from the start until it ends.',
    lesson: 'reinforcement-learning',
  },
  epoch: {
    term: 'Epoch',
    definition:
      'One full pass of the training algorithm over every example in the training set.',
    lesson: 'stochastic-gradient-descent',
  },
  'epsilon-greedy': {
    term: 'Epsilon-greedy',
    definition:
      'Pick a random action with a small chance ε, otherwise the action that looks best.',
    lesson: 'reinforcement-learning',
  },
  error: {
    term: 'Error',
    definition:
      'The prediction minus the real value, for one example. Positive means the model guessed too high; negative means too low.',
    lesson: 'loss-functions',
  },
  example: {
    term: 'Example',
    definition:
      'One recorded case the computer can learn from, such as one day with its temperature and its sales.',
    lesson: 'what-is-ml',
    aliases: ['sample', 'data point'],
  },
  'explained-variance-ratio': {
    term: 'Explained variance ratio',
    definition:
      'The share of the total variance that one principal component holds: its eigenvalue divided by the sum of all eigenvalues.',
    lesson: 'pca',
  },
  'exploding-gradients': {
    term: 'Exploding gradients',
    definition:
      'When gradients grow very large as they are multiplied back through many steps, so training jumps around or breaks.',
    lesson: 'recurrent-networks',
  },
  feature: {
    term: 'Feature',
    definition:
      'One measurable input to a model, such as the size of a house in square feet.',
    lesson: 'data-and-features',
  },
  'feature-engineering': {
    term: 'Feature engineering',
    definition:
      'Making new input columns from the ones you have, such as speed² from speed, so a simple model can see more patterns.',
    lesson: 'polynomial-regression',
  },
  'feature-map': {
    term: 'Feature map',
    definition:
      'The grid of numbers a kernel produces. It shows where in the input the kernel found its pattern.',
    lesson: 'convolutional-networks',
    aliases: ['activation map'],
  },
  'feature-scaling': {
    term: 'Feature scaling',
    definition:
      'Rescaling features to similar ranges, so no feature dominates only because of its units.',
    lesson: 'feature-scaling',
  },
  'feature-selection': {
    term: 'Feature selection',
    definition:
      'Keeping only some features, for example by setting the other weights to exactly zero.',
    lesson: 'regularization',
  },
  'feature-vector': {
    term: 'Feature vector',
    definition:
      'The list of feature values for one example, always in the same order.',
    lesson: 'data-and-features',
  },
  'feed-forward-network': {
    term: 'Feed-forward network',
    definition:
      'A small neural network that processes each word’s vector on its own, inside every transformer block.',
    lesson: 'transformers',
    aliases: ['FFN', 'MLP block'],
  },
  fold: {
    term: 'Fold',
    definition:
      'One of the k groups of rows in cross-validation. In each round, one fold is held out for grading.',
    lesson: 'cross-validation',
  },
  'forward-pass': {
    term: 'Forward pass',
    definition:
      'Running an input through the network layer by layer, from the inputs to the output, to get a prediction.',
    lesson: 'multilayer-perceptron',
  },
  'forward-process': {
    term: 'Forward process',
    definition:
      'The fixed recipe that adds a little random noise to data at each step until only noise is left. Nothing is learned here.',
    lesson: 'diffusion-models',
    aliases: ['noising process'],
  },
  function: {
    term: 'Function',
    definition:
      'A rule that turns each input into exactly one output. Same input, same output, every time.',
    lesson: 'models-as-functions',
  },
  gate: {
    term: 'Gate',
    definition:
      'A number between 0 and 1 that multiplies a signal to decide how much of it gets through.',
    lesson: 'recurrent-networks',
  },
  'gaussian-noise': {
    term: 'Gaussian noise',
    definition:
      'Random numbers drawn from a bell curve: small values are common and large values are rare.',
    lesson: 'diffusion-models',
    aliases: ['random noise'],
  },
  'generalization-gap': {
    term: 'Generalization gap',
    definition:
      'The test loss minus the training loss. A big gap means the model fits its training data much better than new data.',
    lesson: 'training-deep-networks',
    aliases: ['train-test gap', 'gap'],
  },
  'gini-impurity': {
    term: 'Gini impurity',
    definition:
      'The chance that two random picks from a group have different labels. 0 means the group is pure.',
    lesson: 'decision-trees',
  },
  gradient: {
    term: 'Gradient',
    definition:
      'The list of slopes of the loss for every knob of the model. It points uphill, so training steps the other way.',
    lesson: 'gradient-descent',
  },
  'gradient-boosting': {
    term: 'Gradient boosting',
    definition:
      'Boosting where each new small tree is fitted to the negative gradient of the loss. With squared error, that is the residuals.',
    lesson: 'gradient-boosting',
  },
  'gradient-check': {
    term: 'Gradient check',
    definition:
      'A test for backprop code: nudge one weight by a tiny amount and see if the loss changes by about gradient × nudge.',
    lesson: 'backpropagation',
    aliases: ['numerical gradient check'],
  },
  'gradient-clipping': {
    term: 'Gradient clipping',
    definition:
      'Shrinking a gradient that is too big before taking a training step.',
    lesson: 'recurrent-networks',
  },
  'gradient-descent': {
    term: 'Gradient descent',
    definition:
      'A way to train a model: measure the slope of the loss, take a small step downhill, repeat.',
    lesson: 'gradient-descent',
  },
  'greedy-algorithm': {
    term: 'Greedy algorithm',
    definition:
      'An algorithm that picks the best option for the current step only, without planning ahead.',
    lesson: 'decision-trees',
  },
  gru: {
    term: 'GRU (gated recurrent unit)',
    definition:
      'A recurrent network with two gates that decide what to keep in memory and what to replace.',
    lesson: 'recurrent-networks',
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
  'hidden-state': {
    term: 'Hidden state',
    definition:
      'The list of numbers a recurrent network carries from one step to the next. It is its memory.',
    lesson: 'recurrent-networks',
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
  'information-gain': {
    term: 'Gain (information gain)',
    definition:
      "How much a split lowers the impurity: the parent's impurity minus the size-weighted impurity of the two sides.",
    lesson: 'decision-trees',
  },
  'irreducible-noise': {
    term: 'Irreducible noise',
    definition:
      'The part of the error that comes from luck in the data itself. No model can remove it.',
    lesson: 'bias-variance',
  },
  iteration: {
    term: 'Step (iteration)',
    definition: 'One update of the knobs: measure the slope once, step once.',
    lesson: 'gradient-descent',
    aliases: ['step'],
  },
  'k-means-plus-plus': {
    term: 'k-means++',
    definition:
      'A way to choose starting centroids for k-means. Each next centroid is picked at random, with far-away points much more likely to be picked.',
    lesson: 'k-means',
    aliases: ['kmeans++'],
  },
  'k-nearest-neighbors': {
    term: 'k-nearest neighbors (kNN)',
    definition:
      'A model that labels a new example by finding the k most similar known examples and taking a majority vote of their labels.',
    lesson: 'k-nearest-neighbors',
  },
  kernel: {
    term: 'Kernel (filter)',
    definition:
      'A small grid of weights that slides over a picture. In a neural network its values are learned.',
    lesson: 'convolutional-networks',
    aliases: ['filter'],
  },
  label: {
    term: 'Label',
    definition:
      'The correct answer for one example, such as the price a house really sold for.',
    lesson: 'data-and-features',
    aliases: ['target'],
  },
  'language-model': {
    term: 'Language model',
    definition:
      'A model that predicts which token comes next, given the text so far.',
    lesson: 'transformers',
    aliases: ['LLM', 'large language model'],
  },
  'latent-code': {
    term: 'Code (latent vector)',
    definition:
      'The few numbers in the middle of an autoencoder that describe one input.',
    lesson: 'autoencoders',
    aliases: ['bottleneck', 'latent vector'],
  },
  'latent-space': {
    term: 'Latent space',
    definition:
      'The space of all possible codes. Each point can be decoded into an output.',
    lesson: 'autoencoders',
  },
  'layer-normalization': {
    term: 'Layer normalization',
    definition:
      'Rescaling one vector so its numbers have average 0 and spread 1, followed by a learned scale and shift.',
    lesson: 'transformers',
    aliases: ['layer norm'],
  },
  'lazy-learner': {
    term: 'Lazy learner',
    definition:
      'A model that does no work at training time and only stores the data. It computes everything when asked for a prediction.',
    lesson: 'k-nearest-neighbors',
  },
  leaf: {
    term: 'Leaf',
    definition:
      'An end node of a tree. It holds the training examples that reached it and predicts their most common label.',
    lesson: 'decision-trees',
  },
  'learning-rate': {
    term: 'Learning rate',
    definition:
      'How big each downhill step is. Too small is slow; too big overshoots and can blow up.',
    lesson: 'gradient-descent',
  },
  likelihood: {
    term: 'Likelihood',
    definition:
      'How likely the evidence is if a class is true. For spam: how often a word appears in spam, or in normal email.',
    lesson: 'naive-bayes',
  },
  linkage: {
    term: 'Linkage',
    definition:
      'The rule that hierarchical clustering uses to measure the distance between two groups, such as the closest pair (single), the farthest pair (complete), or the average of all pairs.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  'local-minimum': {
    term: 'Local minimum',
    definition:
      'A valley in the loss that is lower than everything around it, but not the lowest point overall. Gradient descent can stop there because the slope is zero.',
    lesson: 'gradient-descent',
  },
  loss: {
    term: 'Loss',
    definition:
      'One number that says how wrong the model is. Training tries to make it small.',
    lesson: 'loss-functions',
    aliases: ['cost', 'error'],
  },
  'loss-function': {
    term: 'Loss function',
    definition:
      "A formula that turns all of a model's errors into one number. Lower is better.",
    lesson: 'loss-functions',
  },
  lstm: {
    term: 'LSTM (long short-term memory)',
    definition:
      'A recurrent network with a separate memory line and three gates, designed to remember over many steps.',
    lesson: 'recurrent-networks',
  },
  'machine-learning': {
    term: 'Machine learning',
    definition:
      'Getting a computer to find a rule from examples, instead of a person writing the rule by hand.',
    lesson: 'what-is-ml',
    aliases: ['ML'],
  },
  'majority-vote': {
    term: 'Majority vote',
    definition:
      'Each of the k neighbors votes for its own label. The label with the most votes wins.',
    lesson: 'k-nearest-neighbors',
  },
  'min-max-scaling': {
    term: 'Min–max scaling',
    definition:
      'Scaling a feature so its smallest value becomes 0 and its largest becomes 1.',
    lesson: 'feature-scaling',
  },
  'mini-batch': {
    term: 'Mini-batch',
    definition: 'A small random group of examples used for one training step.',
    lesson: 'stochastic-gradient-descent',
    aliases: ['batch'],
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
  'model-variance': {
    term: 'Variance (in error)',
    definition:
      'How much the predictions change when the model is trained on a different sample of data. High variance means the model depends a lot on luck.',
    lesson: 'bias-variance',
  },
  momentum: {
    term: 'Momentum',
    definition:
      'An optimizer trick that keeps a running average of past steps, like a ball with inertia. It smooths zigzags and builds speed along a steady slope.',
    lesson: 'optimizers',
    aliases: ['SGD with momentum'],
  },
  mse: {
    term: 'Mean squared error (MSE)',
    definition:
      'The average of the squared misses. Squaring makes big misses count much more than small ones.',
    lesson: 'loss-functions',
    aliases: ['MSE'],
  },
  'multi-armed-bandit': {
    term: 'Multi-armed bandit',
    definition:
      'Several slot machines with unknown odds. The task is to win the most while learning which one is best.',
    lesson: 'reinforcement-learning',
  },
  'multilayer-perceptron': {
    term: 'Multilayer perceptron (MLP)',
    definition:
      'A network built from layers of neurons: the inputs feed a hidden layer, and the last layer gives the answer.',
    lesson: 'multilayer-perceptron',
    aliases: ['MLP', 'multi-layer perceptron'],
  },
  'naive-bayes': {
    term: 'Naive Bayes',
    definition:
      'A classifier that multiplies the prior chance of each class by how likely each observed feature is in that class, assuming the features are independent.',
    lesson: 'naive-bayes',
  },
  'neighbor-graph': {
    term: 'Neighbor graph',
    definition:
      'A drawing that joins each point to its few closest points. It records who is near whom.',
    lesson: 't-sne-and-umap',
  },
  noise: {
    term: 'Noise',
    definition:
      'Random variation in the data that does not repeat, such as a one-off festival boosting sales.',
    lesson: 'overfitting',
  },
  'noise-point': {
    term: 'Noise point',
    definition:
      'In DBSCAN, a point that is neither core nor within eps of any core point. It belongs to no cluster.',
    lesson: 'hierarchical-clustering-and-dbscan',
  },
  'noise-schedule': {
    term: 'Noise schedule',
    definition:
      'The list that says how much noise each step of a diffusion model adds.',
    lesson: 'diffusion-models',
    aliases: ['beta schedule', 'alpha bar'],
  },
  'one-hot-encoding': {
    term: 'One-hot encoding',
    definition:
      'Turning a choice from a list into one yes/no column per option. Exactly one column is 1; the rest are 0.',
    lesson: 'data-and-features',
  },
  optimizer: {
    term: 'Optimizer',
    definition:
      'The rule that turns gradients into weight updates. Plain gradient descent is one optimizer; momentum, RMSProp and Adam are others.',
    lesson: 'optimizers',
    aliases: ['optimiser', 'optimization algorithm'],
  },
  'out-of-bag': {
    term: 'Out-of-bag',
    definition:
      "The examples that were not drawn into a tree's bootstrap sample. That tree never saw them, so they can test it fairly.",
    lesson: 'random-forests',
  },
  overfitting: {
    term: 'Overfitting',
    definition:
      'When a model memorizes its training data, noise included, and does worse on new data.',
    lesson: 'overfitting',
  },
  padding: {
    term: 'Padding',
    definition:
      'A border, usually of zeros, added around a picture so the output does not shrink.',
    lesson: 'convolutional-networks',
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
  perplexity: {
    term: 'Perplexity',
    definition:
      'The t-SNE setting for roughly how many neighbors each point pays attention to.',
    lesson: 't-sne-and-umap',
  },
  pixel: {
    term: 'Pixel',
    definition:
      'One small square of a picture, stored as a number for its brightness, or three numbers for its color.',
    lesson: 'convolutional-networks',
  },
  policy: {
    term: 'Policy',
    definition: 'The rule that says which action to take in each state.',
    lesson: 'reinforcement-learning',
  },
  polynomial: {
    term: 'Polynomial',
    definition:
      'A curve built from powers of the input: 1, x, x², x³, … The highest power is its degree.',
    lesson: 'overfitting',
  },
  'polynomial-regression': {
    term: 'Polynomial regression',
    definition:
      'Linear regression where the features are powers of the input: x, x², x³ and so on, up to a chosen degree.',
    lesson: 'polynomial-regression',
  },
  pooling: {
    term: 'Pooling',
    definition:
      'Shrinking a feature map by replacing each small block with one number, such as its maximum.',
    lesson: 'convolutional-networks',
    aliases: ['max pooling', 'average pooling'],
  },
  'positional-encoding': {
    term: 'Positional encoding',
    definition:
      'A pattern of numbers added to each word’s vector to tell the model where the word sits in the sentence.',
    lesson: 'transformers',
    aliases: ['position embedding'],
  },
  posterior: {
    term: 'Posterior',
    definition:
      'What you believe after seeing the evidence. For spam: the chance that this email is spam, given its words.',
    lesson: 'naive-bayes',
  },
  precision: {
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
  'principal-component': {
    term: 'Principal component',
    definition:
      'A direction in feature space found by PCA. The first one has the most variance; each next one has the most variance left while staying at a right angle to the ones before.',
    lesson: 'pca',
  },
  prior: {
    term: 'Prior',
    definition:
      'What you believe before seeing the evidence. For spam: the share of all email that is spam.',
    lesson: 'naive-bayes',
  },
  probability: {
    term: 'Probability',
    definition:
      'A number from 0 to 1 that says how likely something is. 0.9 means "9 times out of 10".',
    lesson: 'logistic-regression',
  },
  'pure-group': {
    term: 'Pure group',
    definition: 'A group in which every example has the same label.',
    lesson: 'decision-trees',
  },
  'q-learning': {
    term: 'Q-learning',
    definition:
      'A reinforcement learning method that learns a Q-value for every state and action from trial and error.',
    lesson: 'reinforcement-learning',
  },
  'q-table': {
    term: 'Q-table',
    definition: 'A table with one Q-value for every state and action.',
    lesson: 'reinforcement-learning',
  },
  'q-value': {
    term: 'Q-value',
    definition:
      'An estimate of the total (discounted) reward you can expect if you take an action in a state and act well afterwards.',
    lesson: 'reinforcement-learning',
  },
  query: {
    term: 'Query',
    definition:
      'A small vector that describes what a word is looking for in other words.',
    lesson: 'attention',
  },
  'random-forest': {
    term: 'Random forest',
    definition:
      'Many decision trees, each grown on a bootstrap sample and limited to a random subset of features at each split. It predicts by majority vote.',
    lesson: 'random-forests',
  },
  recall: {
    term: 'Recall',
    definition:
      'Of the examples that really are positive, the share the model catches.',
    lesson: 'classification-metrics',
  },
  'receptive-field': {
    term: 'Receptive field',
    definition:
      'The patch of the original input that one number inside a network depends on.',
    lesson: 'convolutional-networks',
  },
  'reconstruction-error': {
    term: 'Reconstruction error',
    definition:
      'How different a rebuilt item is from the original, often measured as mean squared error.',
    lesson: 'autoencoders',
  },
  'recurrent-neural-network': {
    term: 'Recurrent neural network (RNN)',
    definition:
      'A network that reads a sequence one step at a time and feeds its memory back in, using the same weights at every step.',
    lesson: 'recurrent-networks',
  },
  regression: {
    term: 'Regression',
    definition: 'Predicting a number, such as a price or a temperature.',
    lesson: 'linear-regression',
  },
  'regression-tree': {
    term: 'Regression tree',
    definition:
      'A decision tree whose leaves hold numbers (the average target of the training examples in that leaf) instead of class labels.',
    lesson: 'gradient-boosting',
  },
  regularization: {
    term: 'Regularization',
    definition:
      'A penalty that keeps a model simple on purpose, so it generalizes better.',
    lesson: 'regularization',
  },
  'reinforcement-learning': {
    term: 'Reinforcement learning',
    definition:
      'Learning by trial and error: an agent acts, gets a reward or a penalty, and adjusts.',
    lesson: 'reinforcement-learning',
  },
  residual: {
    term: 'Residual',
    definition:
      'The gap between the true value and the prediction for one example.',
    lesson: 'linear-regression',
  },
  'residual-connection': {
    term: 'Residual connection',
    definition:
      'A shortcut that adds a part’s input to its output, so information is not lost and deep networks train well.',
    lesson: 'transformers',
    aliases: ['skip connection'],
  },
  'reverse-process': {
    term: 'Reverse process',
    definition:
      'The step-by-step removal of noise that turns a random blob into new data. A trained network guides each step.',
    lesson: 'diffusion-models',
    aliases: ['sampling'],
  },
  reward: {
    term: 'Reward',
    definition:
      'A number the environment gives after an action. The agent tries to collect as much as it can.',
    lesson: 'reinforcement-learning',
  },
  rmsprop: {
    term: 'RMSProp',
    definition:
      "An optimizer that divides each weight's step by the recent size of its gradients. Steep directions get small steps and flat ones get large steps.",
    lesson: 'optimizers',
    aliases: ['root mean square propagation'],
  },
  'roc-curve': {
    term: 'ROC curve',
    definition:
      'A plot of recall against the false-alarm rate, with one point for every possible threshold.',
    lesson: 'classification-metrics',
  },
  'root-node': {
    term: 'Root node',
    definition:
      'The first node of a tree. It holds all training examples and asks the first question.',
    lesson: 'decision-trees',
  },
  'self-attention': {
    term: 'Self-attention',
    definition: 'Attention where the words of one sentence look at each other.',
    lesson: 'attention',
  },
  sequence: {
    term: 'Sequence',
    definition:
      'A list of items where order matters, like words in a sentence or daily temperatures.',
    lesson: 'recurrent-networks',
  },
  sgd: {
    term: 'Stochastic gradient descent (SGD)',
    definition:
      'Gradient descent that measures the slope on a small random batch of examples instead of all of them. Each step is cheaper but noisier.',
    lesson: 'stochastic-gradient-descent',
    aliases: ['SGD', 'stochastic gradient descent'],
  },
  sigmoid: {
    term: 'Sigmoid',
    definition:
      'An S-shaped function that squashes any number into the range 0 to 1, so it reads as a probability.',
    lesson: 'logistic-regression',
  },
  smoothing: {
    term: 'Smoothing',
    definition:
      'Adding a small count (often 1) to every word in every class, so no word gets a probability of exactly 0.',
    lesson: 'naive-bayes',
  },
  softmax: {
    term: 'Softmax',
    definition:
      'A function that turns any list of scores into positive shares that add up to 1. Bigger scores get bigger shares.',
    lesson: 'attention',
  },
  standardization: {
    term: 'Standardization',
    definition:
      'Scaling a feature so it has mean 0 and standard deviation 1: subtract the mean, then divide by the standard deviation.',
    lesson: 'feature-scaling',
  },
  state: {
    term: 'State',
    definition:
      'A description of the current situation, such as which square the agent is on.',
    lesson: 'reinforcement-learning',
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
  stride: {
    term: 'Stride',
    definition: 'How many pixels a kernel moves between one stop and the next.',
    lesson: 'convolutional-networks',
  },
  stump: {
    term: 'Stump',
    definition: 'A decision tree with only one question, so it has two leaves.',
    lesson: 'gradient-boosting',
  },
  'supervised-learning': {
    term: 'Supervised learning',
    definition:
      'Learning from examples that come with the right answer (a label).',
    lesson: 'what-is-ml',
  },
  'support-vector': {
    term: 'Support vector',
    definition:
      'A training point that sits on the edge of the margin. Only these points decide where an SVM draws its line.',
    lesson: 'support-vector-machines',
  },
  't-sne': {
    term: 't-SNE',
    definition:
      'A method that draws many-feature data in 2D by keeping near neighbors together. Sizes and gaps on its map are not reliable.',
    lesson: 't-sne-and-umap',
    aliases: ['tsne', 't-distributed stochastic neighbor embedding'],
  },
  'tangent-line': {
    term: 'Tangent line',
    definition:
      'A straight line that touches a curve at one point and has the same tilt as the curve there.',
    lesson: 'slopes-and-derivatives',
    aliases: ['tangent'],
  },
  temperature: {
    term: 'Temperature',
    definition:
      'The number that divides scores before softmax. Low values give sharp shares; high values give flat ones.',
    lesson: 'attention',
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
  threshold: {
    term: 'Threshold',
    definition:
      'The score above which a classifier says “positive”. Moving it trades false alarms for misses.',
    lesson: 'classification-metrics',
  },
  token: {
    term: 'Token',
    definition:
      'One piece of a sequence that a model reads, such as a word or part of a word.',
    lesson: 'recurrent-networks',
  },
  training: {
    term: 'Training',
    definition:
      "Adjusting a model's knobs so its answers match the examples better.",
    lesson: 'what-is-ml',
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
  transformer: {
    term: 'Transformer',
    definition:
      'A neural network built from repeated blocks of attention and feed-forward layers. GPT models are transformers.',
    lesson: 'transformers',
    aliases: ['GPT'],
  },
  'typical-miss': {
    term: 'Typical miss (RMSE)',
    definition:
      'Roughly how far off a model is on a typical example. It is the square root of the average squared miss, and its short name is RMSE.',
    lesson: 'train-test-split',
  },
  umap: {
    term: 'UMAP',
    definition:
      'A method that builds a neighbor graph of the data and then lays that graph out in 2D.',
    lesson: 't-sne-and-umap',
    aliases: ['uniform manifold approximation and projection'],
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
  'unsupervised-learning': {
    term: 'Unsupervised learning',
    definition:
      'Learning from examples with no answers given, to find groups or patterns.',
    lesson: 'what-is-ml',
  },
  'validation-set': {
    term: 'Validation set',
    definition:
      'Examples held out from training and used to compare models or settings. The final grade still comes from a separate test set.',
    lesson: 'train-test-split',
  },
  'vanishing-gradients': {
    term: 'Vanishing gradients',
    definition:
      'The learning signal shrinks as it travels back through many layers, so the first layers barely learn. Small activation slopes multiplied together cause it.',
    lesson: 'activation-functions',
    aliases: ['vanishing gradient'],
  },
  variance: {
    term: 'Variance',
    definition:
      'The average squared distance of the values from their mean. A large variance means the values are spread out.',
    lesson: 'pca',
  },
  'variational-autoencoder': {
    term: 'Variational autoencoder (VAE)',
    definition:
      'An autoencoder whose codes are small random clouds pulled toward the middle, so new items can be made by sampling.',
    lesson: 'autoencoders',
    aliases: ['VAE'],
  },
  vector: {
    term: 'Vector',
    definition:
      'An ordered list of numbers. With two numbers you can draw it as an arrow on a map.',
    lesson: 'embeddings',
  },
  vocabulary: {
    term: 'Vocabulary',
    definition:
      'The fixed list of words, or word pieces, that a model knows. Each one has an ID number.',
    lesson: 'embeddings',
  },
  weight: {
    term: 'Weight',
    definition:
      'A number that says how much one input matters. In a line, the weight is the slope.',
    lesson: 'models-as-functions',
    aliases: ['w', 'coefficient'],
  },
  'weight-initialization': {
    term: 'Weight initialization',
    definition:
      'How the weights are set before training starts. Too small and the signal fades away; too large and it blows up. A good start keeps it about the same size in every layer.',
    lesson: 'training-deep-networks',
    aliases: ['initialization', 'init', 'starting weights', 'initial weights'],
  },
  'weight-sharing': {
    term: 'Weight sharing',
    definition:
      'Reusing the same weights at many positions, so the network has far fewer numbers to learn.',
    lesson: 'convolutional-networks',
    aliases: ['parameter sharing'],
  },
  'word-vector': {
    term: 'Word vector',
    definition: 'The list of numbers that stands for a word inside a model.',
    lesson: 'attention',
    aliases: ['embedding vector'],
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
