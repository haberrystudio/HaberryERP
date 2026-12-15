# System architecture

One NestJS process, one PostgreSQL database and one Next.js application. The browser uses /api through a same-origin Next.js rewrite. The API binds to 127.0.0.1:4000. No worker, desktop agent, browser telemetry or Redis service is required.

## NestJS composition

backend/src/app.module.ts registers the modules and HTTP middleware. Each domain folder owns its Nest module and controller. Payroll also has a dedicated injectable service. Controllers still contain application logic in the other modules. There is no separate deployment per domain.

|Folder|Responsibility|
|---|---|
|inventory|Transactional quantity changes and movement history|
|identity|Sign-in, opaque sessions, registration, directory and user creation|
|company|Company metadata and user access changes|
|hr|Employee self-service projections|
|records|Common register writes, field checks, scoped lists, status transitions and leave approval|
|crm|Atomic conversion of won leads and accepted estimates|
|payroll|Salary calculation and approval lifecycle|
|finance|Invoice collections, cash flow and derived trial balance|
|reports|Dashboard counts, all-time records summary and business audit history|
|shared|Prisma connection, parsing, session checks, role capabilities and common errors|

catalog.ts defines the shared register vocabulary. Adding a register requires explicit states, access, parent rules, typed attributes, UI navigation, tests and documentation. Do not put confidential salary fields in shared tasks or project notes.

## Data boundaries

Workspace identity is derived from the session. Record access is checked in records/access.ts. A composite foreign key guards parent and author references. Member IDs inside JSON metadata require explicit application validation. Shared tasks are visible throughout the workspace. Only owners and assignees change task content and status. Sales and HR cannot query company reports through the dashboard.

PostgreSQL keeps member roles, opaque session digests, entries, events, payslips and receipts. Entry revision is incremented on mutation. Updates with stale revisions fail. Receipt insertion and balance update share a transaction. Active salary periods have a partial unique index so cancelled drafts can be replaced. Employee profiles have one linked account per workspace when an account is supplied. Leave approval serializes on the applicant member row to check overlap before changing status.

Migration SQL includes indexes and checks outside the Prisma schema. Review schema diffs before generating new migrations. Earlier timer data is retained for migration safety. No timer endpoint is registered in the current catalog.

## Web client

frontend/src/app/workspace.jsx controls authentication, role-aware navigation, generic field forms, search, pagination and CRM actions. business.jsx contains cash, payroll, employee, company and balance panels. One dashboard request returns counts and five tasks. Privileged users also fetch a monthly cash summary. Lists page by 50. Parent directories, payroll and receipts still need bounded pagination for large deployments.

The design uses the public [Gauzy overview](https://docs.gauzy.co/overview.png) as a layout reference. The implementation uses original Haberry components. No upstream UI code, styles or brand assets are bundled.
