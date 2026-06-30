FROM oven/bun:1.3.12-alpine AS base

WORKDIR /app

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

COPY . .

FROM base AS build

RUN bun run build

FROM joseluisq/static-web-server:2.42.0-alpine AS release

USER root
RUN apk add --no-cache curl

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

COPY --from=build /app/dist ./dist

RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 80

HEALTHCHECK --interval=5s --timeout=5s --retries=3 \
  CMD curl -f http://127.0.0.1/health || exit 1

CMD [ "static-web-server", "--health", "--port", "80", "--page-fallback", "index.html", "--page404", "index.html", "--root", "dist", "--log-level", "info" ]
