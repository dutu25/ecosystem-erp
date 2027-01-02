# Stage 1: Prune monorepo for logistics-api
FROM oven/bun:latest AS pruner
RUN apt-get update && apt-get install -y npm && npm install -g turbo
WORKDIR /app
COPY . .
RUN turbo prune --scope=@ecosystem-erp/logistics-api --docker

# Stage 2: Install dependencies & Full setup
FROM oven/bun:latest AS builder
WORKDIR /app

# Copy pruned workspace structure
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=pruner /app/out/pnpm-workspace.yaml ./pnpm-workspace.yaml

# Install pnpm and dependencies
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://get.pnpm.io/install.sh | ENV="$HOME/.bashrc" SHELL="$(which bash)" sh - && \
    export PATH="/root/.local/share/pnpm:$PATH" && \
    pnpm install --frozen-lockfile

# Copy full source code
COPY --from=pruner /app/out/full/ .

# Stage 3: Production runner
FROM oven/bun:latest AS runner
WORKDIR /app

COPY --from=builder /app /app

EXPOSE 3003
ENV PORT=3003

WORKDIR /app/services/logistics-api
CMD ["bun", "src/index.ts"]
