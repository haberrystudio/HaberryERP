# Haberry ERP · MongoDB Atlas and Mongoose

Use Node.js 22 or 24. From backend, copy .env.example to .env only if missing. Set DATABASE_URL to your Atlas URI including /haberryerp and LOCAL_HTTP=1 for localhost. Allow your IP in Atlas and use a database user with readWrite on this database. Keep credentials out of source control.

Run npm install then npm run start:dev in backend. Mongoose connects and initializes indexes before Nest listens. Check http://127.0.0.1:4000/api/health. Transactions require a replica set such as Atlas.

In frontend run npm install and npm run dev. Open http://localhost:3000. API_ORIGIN defaults to http://127.0.0.1:4000. No database credentials belong in frontend.

Use a disposable database for tests. Existing MongoDB collection names and string IDs are preserved. Older PostgreSQL setup documentation does not apply to this branch.
