# Stage 1: Prune monorepo for shell-portal
FROM node:20-alpine AS pruner
RUN corepack enable && corepack prepare pnpm@12.31.0 --activate
RUN npm install -g turbo
WORKDIR /app
COPY . .
RUN turbo prune --scope=@ecosystem-erp/shell-portal --docker

# Stage 2: Install dependencies & Build
FROM node:20-alpine AS builder
RUN corepack enable && corepack prepare pnpm@12.31.0 --activate
WORKDIR /app

# Copy pruned lockfile and workspace configuration
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=pruner /app/out/pnpm-workspace.yaml ./pnpm-workspace.yaml

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code and build
COPY --from=pruner /app/out/full/ .
RUN pnpm turbo build --filter=@ecosystem-erp/shell-portal...

# Stage 3: Production runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy standalone output and static assets
COPY --from=builder /app/apps/shell-portal/public ./apps/shell-portal/public
COPY --from=builder --chown=nextjs:nodejs /app/apps/shell-portal/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/shell-portal/.next/static ./apps/shell-portal/.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "apps/shell-portal/server.js"]
