FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

FROM base AS api-build
COPY backend/package*.json ./
COPY backend/prisma/schema.prisma ./prisma/schema.prisma
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY backend/ ./
RUN npm run build && test -f dist/main.js && npm prune --omit=dev --ignore-scripts && ./node_modules/.bin/prisma generate

FROM base AS backend
ENV NODE_ENV=production API_BIND=0.0.0.0
COPY --from=api-build /app/node_modules ./node_modules
COPY --from=api-build /app/dist ./dist
COPY --from=api-build /app/prisma/setup.cjs ./prisma/setup.cjs
COPY backend/package.json ./
USER node
EXPOSE 4000
CMD ["node","dist/main.js"]

FROM base AS web-build
ENV CONTAINER_BUILD=1 API_ORIGIN=http://backend:4000
COPY frontend/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY frontend/ ./
RUN npm run build && test -f .next/standalone/server.js

FROM base AS frontend
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=web-build --chown=node:node /app/.next/standalone ./
COPY --from=web-build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node","server.js"]
