# Docker setup for Haberry ERP

## Windows quick start

Install and start Docker Desktop with Linux containers and Docker Compose v2. Use a current version. Git is needed only for cloning. You can use the GitHub ZIP instead and open a terminal inside the extracted folder containing compose.yaml. Node.js, npm, Prisma and PostgreSQL run inside the containers.

```powershell
git clone https://github.com/haberrystudio/HaberryERP.git
cd HaberryERP
docker compose up --build -d
docker compose ps -a
```

If you already have the latest repository, run only the Compose commands from its root. The first build needs internet access to download images and dependencies. No .env file or external database account is required.

Wait for db, backend and frontend to show healthy. A migrate container that shows Exited (0) is expected. Open [Haberry ERP](http://localhost:3000) and create a workspace. There are no default login credentials. See the [feature walkthrough](user-guide.md) for setup and examples.

## What starts

|Service|Purpose|Access|
|---|---|---|
|db|PostgreSQL 16 with persistent pgdata volume|Internal only|
|migrate|Runs Prisma migrate deploy after database readiness and then exits|Internal only|
|backend|NestJS API on port 4000, starts after migration success|Internal only|
|frontend|Next.js standalone web server with /api rewrites to backend|127.0.0.1 port 3000|

The backend image is also used by the migration service. Separate Compose networks keep the frontend off the database network. The frontend health check requests the proxied API and the API checks PostgreSQL. The API origin is baked into the container build. Keep the backend service name unless rebuilding with a matching destination.

## Everyday commands

|Goal|Command from the repository root|
|---|---|
|Start again|docker compose up -d|
|Check every container|docker compose ps -a|
|View recent logs|docker compose logs --tail=100|
|Follow the web and API logs|docker compose logs -f frontend backend|
|Stop and remove containers while retaining data|docker compose down|
|Rebuild after pulling changes|docker compose up --build -d|

Closing the browser does not stop the containers. Do not add the volume removal flag to down if you want to keep your data. A volume is persistent storage, not a backup.

## Optional settings

Set these variables in a root .env file or the shell. Compose defaults to a local test password, local HTTP and a loopback-only binding. These defaults are for development with sample data. Do not expose this setup to a network or the internet.

|Name|Default|Notes|
|---|---|---|
|HABERRY_PORT|3000|Change if the host port is busy. Internal ports stay unchanged.|
|HABERRY_DB_PASSWORD|haberry-local-only|Choose a long random URL-safe password before the first database initialization. Use letters, digits, hyphens or underscores. Keep it private.|
|HABERRY_LOCAL_HTTP|1|Allows cookies over local HTTP. Set to 0 behind HTTPS. This alone does not configure TLS.|

The Compose stack constructs its own DATABASE_URL. Changing the password variable after initialization will not rotate the existing PostgreSQL password. Keep the original setting until a deliberate rotation. The database role is the initial PostgreSQL administrator in this development stack. Use separate least-privilege roles and managed secrets for any production design.

## Backup before upgrading

These PowerShell commands avoid piping binary data through the Windows shell. Run while db is healthy. Save the dump outside the repository and keep it private.

```powershell
$stamp = Get-Date -Format yyyyMMdd-HHmmss
docker compose exec -T db pg_dump -U haberry -d haberry -Fc -f /tmp/haberry.dump
docker compose cp db:/tmp/haberry.dump "../haberry-$stamp.dump"
docker compose exec -T db pg_restore --list /tmp/haberry.dump
```

Check that the host copy exists and is nonempty. Verify restoration separately before relying on it. For example, choose a fresh unused database name on the development server and restore the host copy there. Stop if database creation fails. Do not restore over the live database.

```powershell
docker compose cp "../haberry-$stamp.dump" db:/tmp/verify.dump
docker compose exec -T db createdb -U haberry haberry_verify
docker compose exec -T db pg_restore --exit-on-error --no-owner -U haberry -d haberry_verify /tmp/verify.dump
docker compose exec -T db psql -U haberry -d haberry_verify -c '\dt'
```

Compare restored record counts to the source. The verification database is separate and is not used by the running app. For updates, back up first, review new migrations, run git pull --ff-only on a clean checkout, then rebuild. Do not roll back application code across incompatible migrations.

## Troubleshooting

- Docker daemon unavailable. Start Docker Desktop and check docker info and docker compose version.
- Port conflict. In PowerShell set $env:HABERRY_PORT = "3100", run docker compose up -d again and open http://localhost:3100.
- Migration failure. Inspect docker compose logs migrate db. Check the password used when pgdata was created. Preserve the volume and review Prisma migration history before retrying.
- Web page unavailable. Check docker compose ps -a, then docker compose logs frontend backend. Visit http://localhost:3000/api/health and expect {"ok":true}. Replace the port when customized.
- Sign-in loop. Stay on the same hostname, verify that the local HTTP setting matches your setup, and check cookie blocking.
- Build failure. Review the first failing step in docker compose build --progress=plain or the GitHub Actions Verify job. No reviewed npm lockfile was present at packaging time, so dependency resolution can change.

## Verification

The GitHub Actions docker job uses a disposable runner to validate the Compose configuration, build the images, start the stack, fetch a static asset, create a synthetic user and verify session forwarding. Confirm a successful run for your commit before treating the container build as verified. No cloud deployment is included.
