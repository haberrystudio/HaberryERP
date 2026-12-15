# Operations and verification

For the container stack, use the [Docker guide](docker.md). The manual staging sequence below assumes processes sharing a host.

## GitHub-only verification

Under Actions choose Verify, select Run workflow and target main. Pushes and pull requests also match the workflow. Check the exact commit SHA and both build and test steps. A committed workflow alone does not indicate success.

The runner uses Node 24 and a disposable PostgreSQL 16 service. Its test password is only for the temporary service. No deployment or production secrets are needed. Each application installs its dependencies independently, npm run build generates the Prisma client, compiles the API and builds Next.js. npm test applies migrations and launches the compiled API for HTTP tests. It leaves synthetic records behind, so use a disposable database exclusively.

The API suite covers registration, foreign workspace isolation, assigned work, payroll, duplicate receipts, CRM conversion, leave overlap and account revocation. The web smoke suite starts Next.js and NestJS and checks production HTML and cookie forwarding. The suite does not exercise browser rendering. A production build does not prove that the proxy, cookies or UI work end to end.

## Environment

|Variable|When|Purpose|
|---|---|---|
|DATABASE_URL|Migration and API runtime|PostgreSQL connection string with a dedicated database|
|API_ORIGIN|Web build|Private API origin, defaults to http://127.0.0.1:4000|
|NODE_ENV|Runtime|Set production for secure cookies. Use HTTPS|
|PORT|Web runtime|Next.js listener, normally 3000|

Keep secrets in the host secret manager. Never commit real values. Supply environment variables directly to processes. Do not expose DATABASE_URL to browser bundles.

## Staging sequence

1. Provision an isolated database and HTTPS endpoint. Restrict access to testers.
2. Build from a reviewed commit using Node 24, npm install and npm run build. Capture the generated dependency lockfile for review and switch CI to npm ci once committed.
3. Back up the target database. Review migration SQL and run npm run migrate once.
4. Start npm start and npm run web as separate supervised processes on the same host. Only publish the web listener through HTTPS.
5. Check GET /api/health and complete the README walkthrough with synthetic accounts. Confirm an unauthenticated browser cannot load tenant data.
6. Measure cold and warm dashboard loads, API p50/p95 latency, query counts, RSS and asset transfer. Include data volume and active users with results.

## Failure recovery

For a failed migration, stop writes and inspect Prisma migration history before any repair. Do not reset a populated database. Rehearse restoration into a fresh database, compare row counts and test sign-in and sample records. Roll back application versions only when compatible with the current schema. No automated backup, monitoring or release pipeline is configured.
