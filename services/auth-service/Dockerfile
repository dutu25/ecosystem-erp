# Stage 1: Prune monorepo for auth-service
FROM oven/bun:latest AS pruner
RUN apt-get update && apt-get install -y npm && npm install -g turbo
WORKDIR /app
COPY . .
RUN turbo prune --scope=@ecosystem-erp/auth-service --docker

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

EXPOSE 3001
ENV PORT=3001

WORKDIR /app/services/auth-service
CMD ["bun", "src/index.ts"]
