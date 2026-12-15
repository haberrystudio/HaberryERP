# Architecture

## Runtime topology

The browser sends same-origin JSON requests to Next.js. The rewrite in frontend/next.config.mjs forwards /api/* to the NestJS process on loopback port 4000. Only the web process needs an external listener. This assumes both processes share a network namespace. For separate containers, change the API bind address, restrict ingress to the web service and set API_ORIGIN at build time.

The API is a single Nest module in backend/src/main.ts. The Prisma client uses one process-level connection pool. There is no Redis, worker, persistent browser store or polling service. The trade-off is that other users' changes appear on navigation or refresh. The dashboard currently makes four independent list requests. Replace them with an aggregate endpoint before large deployments.

## Data model

- Workspace owns members and entries. A member belongs to exactly one workspace. Email is globally unique and normalized to lowercase.
- Session stores the SHA-256 digest of a random opaque token and an absolute eight-hour expiry. Sign-out revokes that token. Passwords use Node scrypt with a per-account random salt.
- Entry carries kind, title, optional notes, status, creator, timestamps, optional parent and an integer amount. It is a register for simple workflows. It cannot represent journals, line items, payroll or stock movements.
- Event records the actor, workspace, entry ID, action and server timestamp for each successful entry mutation. Member management and authentication events are outside this log. It is not tamper-proof.

## Integrity decisions

Workspace identity comes from the session. The API checks the kind allowlist, applies role restrictions and builds the workspace filter before each record query. Staff can see team projects, goals and tasks. Time and leave are private to staff authors and visible to the owner. Project and task notes must therefore be appropriate for the whole team.

The migration adds composite foreign keys for creator and parent, preventing cross-company references even when IDs are known. The parent kind is checked in the API. PostgreSQL enforces a partial unique index on running timers per author, including concurrent requests. Preserve the custom SQL constraints in future migrations.

A status change reads the original state and updates only a row still in that state. A competing change can yield 409. The write and activity event commit together. There is no retry key on POST. After a network failure, inspect the list before resubmitting.

## Frontend

The server layout loads a single stylesheet. A client component owns session state and mounts a new panel on navigation. The API supplies status choices and parent types. Authorization remains on the server. The current page is held in memory, so a reload resets navigation. Row lists use 50 records per page. Parent pickers fetch all available pages when opened. Replace this with server-side search for large organisations.

The timer display calculates elapsed time in the browser from server timestamps. Closing the page does not stop a timer. Stopped duration uses updated minus created. Add explicit start and stop fields before introducing editable time records.

## Next refactor

Extract identity, membership, projects, time and billing services with independent DTOs and integration tests. Backfill dedicated financial tables and reconcile amounts before switching reads. Retain the shared entry IDs for event history. Measure the baseline before adding queues or caches.
