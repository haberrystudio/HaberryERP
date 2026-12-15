# Haberry ERP

Web-based company management for agencies. Next.js App Router in frontend/src/app, NestJS modular monolith in backend/src and PostgreSQL migrations under prisma/migrations. This is development software. Use synthetic data until CI, browser checks and accounting review have passed.

## First walkthrough

1. Create a workspace. In Company settings enter the company address, registration and fiscal start month.
2. Under User accounts create separate HR, sales, finance and staff accounts. HR can link an employee profile to a user, then add a shift for that profile.
3. Use the owner account to assign a task. Sign in as staff to work through My work, request leave and review published payslips.
4. Sign in as sales, mark a lead Won and convert it into a client. Create an estimate and mark it Accepted. Finance can convert it to an invoice, mark it Sent and add partial receipts.
5. Have HR prepare a monthly payslip. Review as owner and approve. Record an external payment reference as finance. Inspect the monthly cash view and all-time trial balance.

## Documentation

- [Backend modules and integrity boundaries](docs/architecture.md)
- [HTTP endpoints and examples](docs/api.md)
- [Roles, HR, payroll and financial interpretation](docs/workflows.md)
- [Operations and GitHub verification](docs/operations.md)
- [Coverage and remaining gaps](docs/coverage.md)

No desktop client, employee monitoring or AI features. Manual timesheets are submitted by users. The audit history records business changes. No bank transfers or automatic email delivery occur.
