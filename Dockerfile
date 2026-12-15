FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi

FROM dependencies AS api-build
COPY prisma ./prisma
RUN ./node_modules/.bin/prisma generate
COPY backend ./backend
RUN ./node_modules/.bin/tsc -p backend && test -f dist/main.js && npm prune --omit=dev --ignore-scripts

FROM base AS backend
ENV NODE_ENV=production API_BIND=0.0.0.0
COPY --from=api-build /app/node_modules ./node_modules
COPY --from=api-build /app/dist ./dist
COPY --from=api-build /app/prisma ./prisma
COPY package.json ./
USER node
EXPOSE 4000
CMD ["node","dist/main.js"]

FROM dependencies AS web-build
ENV CONTAINER_BUILD=1 API_ORIGIN=http://backend:4000
COPY frontend ./frontend
RUN ./node_modules/.bin/next build frontend && test -f frontend/.next/standalone/frontend/server.js

FROM base AS frontend
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=web-build --chown=node:node /app/frontend/.next/standalone ./
COPY --from=web-build --chown=node:node /app/frontend/.next/static ./frontend/.next/static
USER node
EXPOSE 3000
CMD ["node","frontend/server.js"]
