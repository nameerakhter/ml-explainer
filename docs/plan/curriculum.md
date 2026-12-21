# Curriculum plan

Audience: a complete beginner. High-school algebra is the only assumption. Each lesson teaches one
idea, lets the reader play with it, and links forward. The source of truth for order, slugs and
status is `src/lib/curriculum.ts`.

Today the site has 3 lessons: linear regression, logistic regression, SVM. Gradient descent is
only explained inside two of them, and nothing comes before them.

## Tracks and lessons

Status: **live** = exists today. Wave = which batch of parallel work builds it.

### Track 1 — Start here: how machines learn (wave 1)
| # | Slug | Lesson | Core interactive |
| --- | --- | --- | --- |
| 1 | `what-is-ml` | What is machine learning? | Write rules by hand vs. let a model learn from labeled points you place |
| 2 | `data-and-features` | Data, features & labels | Turn a table row into a point; pick which features to plot |
| 3 | `models-as-functions` | Models are functions with knobs | Turn the w and b knobs to fit points |
| 4 | `loss-functions` | Measuring mistakes: loss | Drag points, watch residual squares and MSE vs MAE change |
| 5 | `slopes-and-derivatives` | Slopes: which way is downhill? | Slide a tangent line along a curve; see slope sign and size |
| 6 | `gradient-descent` | Gradient descent | Ball on a 1D loss curve, then a 2D contour; learning-rate slider (too small / just right / diverges) |
| 7 | `stochastic-gradient-descent` | Stochastic & mini-batch gradient descent | Batch-size slider; noisy vs smooth paths |

### Track 2 — Predicting things: supervised learning (wave 1)
| Slug | Lesson | Status |
| --- | --- | --- |
| `linear-regression` | Linear regression | live |
| `polynomial-regression` | Curves & feature engineering | new |
| `logistic-regression` | Logistic regression | live |
| `k-nearest-neighbors` | k-nearest neighbors | new |
| `naive-bayes` | Naive Bayes | new |
| `decision-trees` | Decision trees (Gini, entropy, splits) | new |
| `random-forests` | Random forests (bagging) | new |
| `gradient-boosting` | Gradient boosting | new |
| `support-vector-machines` | Support vector machines | live |

### Track 3 — Will it work on new data? (wave 1)
| Slug | Lesson |
| --- | --- |
| `train-test-split` | Train, validation & test sets |
| `overfitting` | Overfitting & underfitting |
| `bias-variance` | The bias–variance tradeoff |
| `regularization` | Regularization (L1 & L2) |
| `cross-validation` | Cross-validation |
| `classification-metrics` | Confusion matrix, precision, recall, ROC & AUC |
| `feature-scaling` | Feature scaling & normalization |

### Track 4 — Finding structure: unsupervised learning (wave 1)
| Slug | Lesson |
| --- | --- |
| `k-means` | k-means clustering |
| `hierarchical-clustering-and-dbscan` | Hierarchical clustering & DBSCAN |
| `pca` | Principal component analysis (PCA) |

### Track 5 — Neural networks (wave 1)
| Slug | Lesson |
| --- | --- |
| `perceptron` | The artificial neuron |
| `activation-functions` | Activation functions |
| `multilayer-perceptron` | Layers & the XOR problem |
| `backpropagation` | Backpropagation & the chain rule |
| `optimizers` | Momentum, RMSProp & Adam |
| `training-deep-networks` | Initialization, batch norm & dropout |

### Track 6 — Deep learning architectures (wave 2)
`convolutional-networks`, `recurrent-networks`, `embeddings`, `attention`, `transformers`

### Track 7 — Generative models & beyond (wave 3)
`autoencoders`, `diffusion-models`, `t-sne-and-umap`, `reinforcement-learning`

Total: 41 lessons (3 live, 29 in wave 1, 5 in wave 2, 4 in wave 3).

## How to write a lesson (content guide)

1. **Hook with a real question, no math.** "How does your phone know this email is spam?"
2. **One running example for the whole lesson** (house prices, spam, fruit, etc.).
3. **Order: analogy → play → words → symbols → numbers.** The formula comes after the reader has
   already felt the idea in the widget. Math sits behind `MathReveal` ("Show the math").
4. **Every widget has:** a legend before it, a `Readout` that says the state in words, and 1–3
   `TryThis` goals that tick when met ("Make the learning rate so big that the ball flies off").
5. **Define every new term on first use** with `KeyTerm`; add it to `src/lib/glossary.ts`.
6. **One `QuickCheck` per major section.** Explain why wrong answers are wrong.
7. **End with `Recap`** ("You can now…") and link the next lesson.
8. **Words:** short sentences, active voice, second person ("you"), no jargon without a definition,
   no "simply/obviously/just". Target 10–20 minutes reading per lesson.
9. **Honesty:** say when a simplification is a simplification. Real numbers must be correct.
10. **Link back** to earlier lessons instead of re-teaching (e.g. every algorithm links to
    `gradient-descent` instead of re-explaining it).

## Engineering rules for lesson work

- Route: `src/routes/_app/<slug>/index.tsx`, page-only parts in `-components/`.
- Math and simulations: new files in `src/lib/ml/<topic>.ts` (pure functions, no React). Do not
  rewrite `src/lib/ml/math.ts`; add to it only if a function is truly shared.
- Datasets: small, hand-made or seeded-random, in `src/lib/ml/datasets/<name>.ts`.
- Use the lesson/viz kit from `docs/plan/ui-redesign.md` once it is on `main`. Until then use the
  existing `@/components/ml-explainer` components; they stay API-compatible.
- Register the lesson: set its `status` to `'live'` in `src/lib/curriculum.ts`. Do not edit the app
  shell or home page; they read the registry.
- `src/routeTree.gen.ts` is generated. On rebase conflicts, take either side and run `bun run build`.
- No `useEffect` for derived state (see `.agents/skills/no-use-effect`).
- Before a PR: `bun run typecheck`, `bun run lint`, `bun run build` all pass.
