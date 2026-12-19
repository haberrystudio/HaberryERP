# Haberry ERP · MongoDB Atlas

This branch uses MongoDB 7+ with replica set transactions. Start with a fresh development database. No PostgreSQL data is copied. SQL migrations and PostgreSQL instructions elsewhere in the repository describe the main branch only.

## Windows setup

1. In Atlas create a database user with readWrite access to the dedicated haberryerp database. Add your current public IP to Network Access. Copy the Drivers connection URI, URL-encode special characters in the credentials and set the database name to haberryerp.
2. In the repository root create .env using .env.example as a template. Set DATABASE_URL. Never commit credentials or share expanded Compose configuration.
3. Start Docker Desktop and run these commands.

```powershell
docker compose -p haberryatlas up --build -d
docker compose -p haberryatlas ps -a
```

The migrate job creates collections and indexes without dropping data and exits with code 0. It uses a custom setup script to preserve partial unique indexes. Do not run prisma migrate or db push. The backend and frontend should become healthy. Open http://localhost:3000 and create a workspace using sample data. Check http://localhost:3000/api/health if startup fails. Stop with docker compose -p haberryatlas down. The Atlas data stays in your cluster.

For native development with Node 24 set DATABASE_URL and LOCAL_HTTP=1 in backend/.env, then run npm install, npm run migrate and npm run start:dev inside backend. In frontend run npm install and npm run dev. Run tests only against a separate disposable replica set.

[Application guide](docs/user-guide.md) · [API](docs/api.md) · [Verification](../../actions)
