# syntax=docker/dockerfile:1

# ---- build -----------------------------------------------------------------
# Full toolchain: pnpm via corepack, dev dependencies, Vite + Nitro.
FROM node:24-slim AS build
WORKDIR /app
RUN corepack enable

# Dependencies first, so source edits don't invalidate the install layer.
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm check:brand && pnpm build

# ---- runtime ---------------------------------------------------------------
# Nitro's node-server output is self-contained (dependencies are bundled into
# .output/server), so the image carries Node and .output/ and nothing else: no
# pnpm, no node_modules, no source.
FROM node:24-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

# Left owned by root: the app user can read it but not write it, so a
# compromised process cannot rewrite the code it is serving.
COPY --from=build /app/.output ./.output

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/api/health`).then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

CMD ["node", ".output/server/index.mjs"]
