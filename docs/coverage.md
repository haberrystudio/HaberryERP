# Coverage and release gates

See the [782-row register](feature-register.md) for detailed changes. This web implementation is under development. Desktop software, AI features, screen capture, idle monitoring and automatic activity tracking are excluded by design.

|Area|Implemented in source|Still missing or requiring validation|
|---|---|---|
|Company|Profile, workspace boundaries, role assignment and suspension|Multi-company switching, branches, custom permissions, SSO, invitations, recovery and MFA|
|HR|Profiles, teams, recruiting register, interviews, shifts, reviews and leave approvals|Accrual, balances, attendance policies, offer generation and automated onboarding|
|Tasks|Assignments, boards, priorities, deadlines, comments and personal task list|Dependencies, notifications and attachments|
|Payroll|Salary revisions, batch drafts, net calculations, approval, payment reference and print view|Unattended monthly scheduling, rate corrections, tax and statutory deductions, reversals and bank payout|
|CRM|Lead stages, conversion, clients, proposals, appointments and estimates|Pipeline customization, email sync, contact timeline and automated follow-up|
|Accounting|INR line items, receipts, derived trial balance, current receivables and monthly cash|Statutory invoices, journals, payment gateways, refunds, reconciliation, recurring execution and period close|
|Inventory|Stock movements, supplier, purchase and asset registers|Automatic goods receipt, warehouses and valuation|
|UI|Routed screens, boards and tables, summary cards, month filter and charts|Browser verification, full Gauzy page comparison, internationalization, accessibility testing|
|Operations|Migrations, API integration tests, web smoke tests, GitHub Actions definition|Confirmed CI run, reviewed dependency lock, backup rehearsal, observability, security review and load tests|

No deployment, legal compliance or performance result is implied. Use disposable data. Verify access for every role before processing real employee, customer or salary information. Check the 0006 migration against existing duplicate employee links before applying it to populated systems.
