# ML Explainer

Interactive lessons that teach machine learning from zero. No account, no setup, no jargon you have not been shown first.

**Live site: [ml-explainer.nameer.live](https://ml-explainer.nameer.live)**

If a lesson helped you, please star this repository. It helps other learners find it.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## What this is

Every lesson teaches one idea. You play with it first, then read the words, then see the math. High-school algebra is the only thing you need.

- **Play before formulas.** Each lesson has live widgets: drag points, turn knobs, run training step by step.
- **Plain words.** Short sentences. Every new term is defined where it first appears and collected in a glossary.
- **Honest.** When a demo is a toy or a simplification, the lesson says so.
- **Runs in your browser.** The models are small TypeScript implementations. There is no backend.

## Curriculum

41 lessons in 7 tracks. The order, slugs and status live in [`src/lib/curriculum.ts`](src/lib/curriculum.ts).

| Track                           | Lessons                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Start here                   | What is ML, data and features, models as functions, loss, slopes, gradient descent, stochastic gradient descent                      |
| 2. Predicting things            | Linear, polynomial and logistic regression, k-nearest neighbors, naive Bayes, decision trees, random forests, gradient boosting, SVM |
| 3. Will it work on new data?    | Train/test split, overfitting, bias–variance, regularization, cross-validation, classification metrics, feature scaling              |
| 4. Finding structure            | k-means, hierarchical clustering and DBSCAN, PCA                                                                                     |
| 5. Neural networks              | Perceptron, activation functions, multilayer perceptron, backpropagation, optimizers, initialization, batch norm and dropout         |
| 6. Deep learning architectures  | Convolutional networks, recurrent networks, embeddings, attention, transformers                                                      |
| 7. Generative models and beyond | Autoencoders, diffusion models, t-SNE and UMAP, reinforcement learning                                                               |

## Run it locally

You need [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

The app runs at [http://localhost:5173](http://localhost:5173).

## Scripts

| Script      | What it does                               |
| ----------- | ------------------------------------------ |
| `dev`       | Starts the Vite dev server with hot reload |
| `build`     | Type-checks and builds for production      |
| `preview`   | Serves the production build locally        |
| `typecheck` | Runs the TypeScript checks                 |
| `lint`      | Runs ESLint                                |
| `format`    | Runs Prettier                              |

## Tech stack

React 19, Vite, TanStack Router, Tailwind CSS 4, shadcn/ui, D3, KaTeX, TypeScript, Bun.

## Project layout

```
src/
├── routes/_app/<lesson>/   # One folder per lesson (index.tsx + -components/)
├── components/lesson/      # Shared lesson kit: layout, callouts, quick checks, playgrounds
├── lib/ml/                 # Pure TypeScript models and simulations, no React
├── lib/curriculum.ts       # Lesson registry: order, slugs, status
└── lib/glossary.ts         # Every key term, in beginner words
docs/plan/                  # Curriculum and UI plans, including the lesson writing guide
docker/                     # Production Docker image
```

## Contributing

Contributions are welcome: new lessons, fixes, clearer wording, better widgets.

1. Read [`docs/plan/curriculum.md`](docs/plan/curriculum.md). It has the lesson writing guide and engineering rules.
2. Copy the structure of a finished lesson, for example `src/routes/_app/optimizers/`.
3. Put math and simulations in `src/lib/ml/` as pure functions. Keep React out of them.
4. Add new terms to `src/lib/glossary.ts` and set your lesson to `live` in `src/lib/curriculum.ts`.
5. Make sure `bun run typecheck`, `bun run lint` and `bun run build` all pass, then open a pull request.

Found a mistake in a lesson? Open an issue. Correct numbers matter more than anything else here.

## Docker

```bash
docker build -f docker/Dockerfile -t ml-explainer .
```

The image serves the static build on port `80` with [static-web-server](https://github.com/static-web-server/static-web-server).

## License

[MIT](LICENSE). Use it, fork it, teach with it.
