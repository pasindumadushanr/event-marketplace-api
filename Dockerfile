FROM node:22-trixie-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -r /var/lib/apt/lists/*
WORKDIR /app

FROM base AS build
COPY package*.json prisma.config.ts ./
COPY prisma/schema.prisma prisma/
RUN npm ci --no-audit --no-fund
COPY nest-cli.json tsconfig*.json ./
COPY src src
RUN npm run build && test -f dist/src/main.js

FROM build AS reduced
RUN npm prune --omit=dev --ignore-scripts --no-audit --no-fund && node -e "require('@prisma/client');import('file-type')"

FROM base AS runtime
ENV NODE_ENV=production PORT=3001
COPY --from=reduced /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY package.json ./
COPY scripts/rds-backup/*.cjs scripts/rds-backup/
RUN apt-get update && apt-get install -y --no-install-recommends postgresql-client && rm -r /var/lib/apt/lists/* && install -d -o node -g node /app/uploads
USER node
EXPOSE 3001
CMD ["node","dist/src/main.js"]
