# @repo/client

React frontend for ML Explainer. Built with Vite, TanStack Router, Tailwind CSS, and shadcn/ui.

See the [root README](../../README.md) for monorepo setup and Docker instructions.

## Development

From the repository root:

```bash
bun run --filter=@repo/client dev
```

Or from this directory after installing dependencies at the root:

```bash
bun run dev
```

The dev server runs at [http://localhost:5173](http://localhost:5173) by default.

## Scripts

| Script            | Description                                                        |
| ----------------- | ------------------------------------------------------------------ |
| `dev`             | Starts the Vite development server with HMR                        |
| `build`           | Type-checks with `tsc`, then produces a production build with Vite |
| `preview`         | Serves the production build locally for testing                    |
| `lint`            | Runs ESLint with auto-fix                                          |
| `format`          | Formats files with Prettier                                        |
| `typecheck`       | Runs `tsc --noEmit`                                                |
| `typecheck:watch` | Runs `tsc --watch --noEmit`                                        |

## Project structure

```
src/
├── components/       # UI components (shadcn/ui) and ML explainer components
├── hooks/            # React hooks
├── lib/              # ML math/data utilities and shared helpers
├── routes/           # TanStack Router file-based routes
├── styles/           # Global CSS
├── app.tsx           # App shell and providers
└── main.tsx          # Entry point
```

### Routing

Routes live under `src/routes/` and are generated into `src/routeTree.gen.ts` by the TanStack Router Vite plugin.

## Production build

```bash
bun run --filter=@repo/client build
```

Output is written to `dist/`.

### Docker

Build from the **repository root**:

```bash
docker build \
  -f apps/client/docker/Dockerfile \
  -t ml-explainer-client \
  .
```

The image serves the static build on port `80` using static-web-server.
