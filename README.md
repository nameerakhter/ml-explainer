# ML Explainer

Interactive visual guides for machine learning concepts. Built with **Vite**, **React**, and **TanStack Router**, orchestrated with **Turborepo** and **Bun**.

## Tech stack

| Layer   | Technologies                                      |
| ------- | ------------------------------------------------- |
| Client  | React 19, Vite, TanStack Router, Tailwind, shadcn |
| Tooling | TypeScript, ESLint, Prettier, Turbo               |

## Project structure

```
.
├── apps/
│   └── client/          # Vite + React frontend (@repo/client)
├── packages/
│   └── config/          # Shared ESLint and Prettier config (@repo/config)
└── scripts/             # Root-level utility scripts
```

## Getting started

```bash
# Install dependencies
bun install

# Start the client in development mode
bun run dev
```

The client runs at [http://localhost:5173](http://localhost:5173) by default.

## Scripts

| Script             | Description                                      |
| ------------------ | ------------------------------------------------ |
| `dev`              | Starts the client dev server via Turbo           |
| `build`            | Builds all packages via Turbo                    |
| `typecheck`        | Runs TypeScript checks across the monorepo       |
| `lint` / `format`  | Runs ESLint and Prettier across the monorepo     |

### Client — `@repo/client`

| Script    | Description                                   |
| --------- | --------------------------------------------- |
| `dev`     | Starts the Vite development server with HMR   |
| `build`   | Type-checks and produces a production build   |
| `preview` | Serves the production build locally           |

Run client scripts from the repo root:

```bash
bun run --filter=@repo/client dev
bun run --filter=@repo/client build
```

## Docker

Build the production client image from the **repository root**:

```bash
docker build \
  -f apps/client/docker/Dockerfile \
  -t ml-explainer-client \
  .
```

The image serves the static build on port `80` using [static-web-server](https://github.com/static-web-server/static-web-server).
