# LynxNode Trust Service — Dockerfile
FROM node:20-alpine AS builder
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY services/trust-service/package.json ./services/trust-service/
RUN pnpm install --frozen-lockfile
COPY services/trust-service/tsconfig.json ./services/trust-service/
COPY services/trust-service/src ./services/trust-service/src
RUN pnpm --filter trust-service build

FROM node:20-alpine
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml ./
COPY services/trust-service/package.json ./services/trust-service/
RUN pnpm install --frozen-lockfile --prod
COPY --from=builder /app/services/trust-service/dist ./services/trust-service/dist
ENV NODE_ENV=production
EXPOSE 7000
HEALTHCHECK --interval=15s --timeout=10s --retries=5 \
  CMD wget -qO- http://localhost:7000/health || exit 1
CMD ["node", "services/trust-service/dist/index.js"]
