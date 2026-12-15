# Haberry ERP

A self-hosted agency workspace built with Next.js, NestJS, Prisma and PostgreSQL. Early development. No production deployment or full Gauzy compatibility is claimed.

## Walkthrough

1. Create a workspace with an owner account. Add a staff account under Team.
2. Create a client, link a project to it and create a task under that project.
3. In a second browser session, sign in as staff, start a timer against that task and stop it through Move to.
4. As owner, open Time tracker to see the session. Create an invoice for the client and move it from Draft to Sent to Paid. Status updates are manual.
5. Inspect Activity to see the record history.

## Engineering guide

- [Architecture and implementation decisions](docs/architecture.md)
- [HTTP API, examples and permissions](docs/api.md)
- [Operations, configuration and verification](docs/operations.md)
- [Coverage and release gates](docs/coverage.md)
- [GitHub Actions](../../actions)

No upstream Gauzy source or brand assets were imported. This implementation has its own interface and API. Use synthetic data until the release gates are met.
