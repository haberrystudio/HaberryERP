# Scope compared with Gauzy

Reference [Gauzy](https://github.com/ever-co/gauzy). This is an independent first implementation based on public functionality. No exhaustive upstream audit, data import or side-by-side acceptance test has been performed.

|Area|In this repository|Outstanding work|
|---|---|---|
|Identity|Workspace registration, password sessions, owner and staff|Invitations, password recovery, MFA, permission editor, switching companies|
|Organisation|Staff directory|Departments, teams, employee profiles, onboarding, contracts|
|Work|Task and project lists, status changes, goals|Assignments, due dates, boards, subtasks, dependencies, comments, measurable OKRs|
|Time|Web start and stop, persistent sessions|Pause, manual corrections, timesheet approval, reports, offline sync|
|Desktop|None|Tauri client, signed installers, opt-in activity capture, retention and privacy controls|
|CRM|Lead stages and client register|Contact fields, lead conversion, pipeline rules, proposals and estimates|
|Billing|Client-linked INR invoice and expense registers|Invoice numbering, lines, taxes, PDFs, recurring billing, reconciliation and ledger|
|People|Leave decisions and candidate stages|Leave dates, balances, calendars, interviews, offers, attendance and payroll|
|Assets|Equipment status|Custody history, stock levels, vendors, procurement|
|Analytics|Record counts, recent tasks and activity|Financial and productivity reports, filtering, exports and historical charts|
|Extensions|None|Plugin contracts, notification services, webhooks and external providers|

## Release gates

- Verify a clean remote build, commit a reviewed lockfile, run dependency checks and test a fresh migration.
- Add login and registration throttling, account verification, secure invitation and recovery flows, session cleanup, origin checks and a tenant permission review.
- Exercise concurrent writes, cross-tenant access for every endpoint, browser navigation, accessibility and mobile layouts.
- Add backup and restore drills, structured logging with credential redaction, metrics and incident procedures.
- Before claiming parity, pin an upstream revision, inventory routes and plugins by role, document expected outputs and run matching acceptance scenarios.
- Before claiming a lighter runtime, benchmark equivalent datasets, concurrency and workflows on identical hardware. No memory, latency or capacity figures have been measured.
