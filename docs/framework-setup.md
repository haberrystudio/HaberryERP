# Running the two applications

Use Node 24 with npm for development and a separate PostgreSQL 16 database. Docker Compose remains the one-command alternative. Do not run project generators inside this checkout. They create new applications and can conflict with the existing source.

## Framework baseline

The framework comparison workflow runs the [Next.js generator](https://nextjs.org/docs/app/api-reference/cli/create-next-app) and [Nest CLI](https://docs.nestjs.com/first-steps) in a disposable runner directory. The following commands describe fresh projects only.

```sh
npx create-next-app@latest frontend --yes --src-dir --use-npm --disable-git
npm install -g @nestjs/cli
nest new backend --package-manager npm --skip-git
```

The production project retains existing code. Its versions are declared in the two manifests. The comparison workflow is independent and does not upgrade or replace either application. Existing React components are JavaScript with TypeScript App Router entry points. Next uses Tailwind CSS 4, PostCSS, ESLint, Turbopack and the @/* alias. Nest uses a local CLI, TypeScript, src/main.ts and src/app.module.ts.

## Existing checkout on Windows

From the repository root, open two PowerShell terminals. Use the following in the first terminal if running against your own PostgreSQL instance.

```powershell
cd backend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set DATABASE_URL in backend/.env to a disposable, empty development database that your user can migrate. The example is a placeholder. Do not use live databases for tests.

```powershell
npm install
npm run migrate
npm run start:dev
```

In the other terminal, from the repository root, run

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The API health check is http://127.0.0.1:4000/api/health. The web rewrite defaults to this host. Change API_ORIGIN in frontend/.env.local if the API address changes. Restart Next after configuration changes. The root .env is for Compose overrides. Neither native application requires a global CLI installation.

## Build and verify

From the root, npm install invokes both child installs. npm run build compiles Nest and Next. Run npm start and npm run web in separate terminals for production builds. Use HTTPS with secure cookies in production. npm test migrates a dedicated test database and launches production artifacts. Set DATABASE_URL in the test shell because the root test runner spawns Node from the repository root.

The Verify workflow checks both projects, API and web integration tests, native dev commands, Docker startup and a browser session. The Framework scaffolds workflow checks fresh CLI templates separately. A workflow definition is not a test result. No reviewed lockfiles are committed yet.
