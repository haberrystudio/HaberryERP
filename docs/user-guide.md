# Haberry ERP user guide

Start with the [Docker instructions](docker.md). Use sample data for this walkthrough. The interface is under development. Do not upload real payroll or client data until the verification and release checks are complete.

## 1. Open a workspace

Visit http://localhost:3000 and select **Create your first workspace**. Supply the company name, email and a unique password of 12–128 characters. The first account becomes the owner of that workspace. Registering again creates another workspace. To add teammates to the same company use **Employees → User accounts** instead.

Open a section from the sidebar or use the header dropdown. Some screens depend on your role. Most registers have **New record**, a title search, a status filter and a **Move to** menu. Lists show up to 50 entries per page. Use **Reset** when a new entry is hidden by a filter.

## 2. Set up the company

1. Under **Resources → Company settings**, fill in the company name, address, registration, phone, email and fiscal start month. The fiscal start is currently informational.
2. Under **Employees → User accounts**, add separate test accounts. Choose a role before saving. Open another browser profile or private window to check the employee experience.
3. Create a department, then a team linked to it. Create an employee profile, select the team and link the login in the Account field. Set the profile to Active. A login and an employment profile serve different purposes.
4. Create shifts against the employee profile. The employee can see them under **My work**. A task assignment uses the login account.
5. When someone leaves, offboard the profile and disable the login separately. Updating account access ends the user's sessions.

|Role|Main screens and decisions|
|---|---|
|Owner|All company screens, permissions, salary approval, reports and audit history|
|HR|Employee files, recruiting, shifts, leave approval, policies and payroll drafts|
|Sales|Lead pipeline, clients, estimates, appointments, contracts and proposals|
|Finance|Invoices, collections, expenses, suppliers, payments, payroll settlement and balances|
|Staff|My work, shared project and task lists, leave, manual timesheets and personal payslips|

HR and finance have company-wide payroll visibility. Keep salary details out of shared project and task notes. Login sessions expire after eight hours. Account creation uses passwords directly. Self-service password recovery is not available.

## 3. Run a sample client project

Use a fictional client called Cedar Studio. The following paths show which records connect.

|Step|Action|Expected result|
|---|---|---|
|1|Sales creates a lead with contact details, marks it Won and selects Convert to client.|The client appears in Clients. The original lead becomes Converted.|
|2|Owner creates a project linked to Cedar Studio and adds a milestone.|The project can be selected on new tasks.|
|3|Owner creates a task called Review homepage, selects the project, employee login, priority and due date.|The assignee sees the open task under My work.|
|4|Employee starts and completes the task. Add comments through Task comments and select the task.|Completed work leaves the personal open list and stays in Tasks.|
|5|Employee submits a timesheet with dates, project and minutes. HR or owner reviews it.|The submitted record becomes Approved or Rejected.|

Timesheets are manually entered. There is no background employee monitoring. Shared tasks are visible to the workspace. The owner or assigned employee can change them.

## 4. Estimate, invoice and collect

1. Sales creates an estimate for Cedar Studio for ₹25,000. Enter rupees per line, quantity, discount and optional tax percentage. Mark it Accepted.
2. Finance or owner selects **Convert to invoice** on the accepted estimate. The invoice starts as Draft. Verify the amount and client before continuing.
3. Set the invoice to Sent. This records a status only. Arrange delivery separately.
4. After receiving money externally, enter ₹10,000 and a unique receipt reference under the sent invoice. Select **Add receipt**. The invoice should show ₹15,000 due.
5. Record the remaining ₹15,000 with a different reference. The invoice moves to Paid. **Accounting → Payments** lists receipts.

Use **Income** for other funds. Recording the same invoice collection in Income would double-count cash. After a network error, check Payments before repeating a submission. Amounts and linked parents cannot be changed through ordinary edits. Refunds, tax itemization and automatic delivery are not implemented.

## 5. HR and salaries

- Use Positions, Recruitment and Interviews to record hiring stages. Create the employee profile and login separately after hiring.
- Use Leave requests with inclusive start and end dates within one calendar year. Split a request crossing New Year. HR cannot decide its own leave. Approval rejects overlapping approved dates.
- Use Reviews, Holidays and Shifts to keep schedules and decisions. Holiday exclusions and leave accrual are manual.

### Payroll example

In **Employees → Payroll**, choose the salary month. HR or owner opens **Prepare salary**, selects the account and enters the following rupee amounts.

|Component|Amount|
|---|---:|
|Basic salary|₹20,000|
|Allowances|₹1,000|
|Bonus|₹500|
|Deductions|₹800|
|Net salary|₹20,700|

HR creates the draft. The owner checks and approves it. Cancel an incorrect draft before preparing a replacement. Only one active slip is allowed per employee and month. After paying the employee externally, finance records the payment reference. Employees choose the same month to view and print their own approved or paid slips. Use the browser print dialog to save as PDF if available.

No bank transfer, automatic payroll tax calculation or return filing takes place. Approved payments have no reversal workflow. Verify before approving.

## 6. Reports and other registers

|View|How to interpret it|
|---|---|
|Overview|Role-dependent counts and five recent tasks. Owner and finance also see monthly cash figures.|
|Cash flow|Collections plus other income minus recorded expenses and paid net salaries. The month is UTC. Outstanding invoices and active employees are current snapshots.|
|Trial balance|Derived totals for eight accounts, assuming zero opening balances. It is not a full general ledger.|
|Reports|Owner-only totals by status with CSV export. CSV amounts are in paise. Divide by 100 to obtain rupees.|
|Audit history|Latest 100 recorded business changes. This is not a complete security audit log.|
|Inventory and equipment|Use Stock movements for quantity changes. Maintain suppliers, purchase orders and custodians separately. Receiving an order does not automatically adjust stock.|
|Documents, policies and help articles|Maintain reference links, notes and publication states. This is not file storage.|
|Recurring expenses|Record frequency and next due date. Create the actual expense manually when it occurs.|

For the precise permission model and limitations, see [workflows](workflows.md), [API reference](api.md) and [coverage](coverage.md).

## New workspace controls

- Open Account security to review sign-ins, revoke another session or change your password. Changing it signs you out everywhere.
- Bookmark a register URL such as /task or /lead. Board supports dragging cards and an accessible Move to selector. Calendar and Table show the current page. Choose columns in Table to hide or reveal fields. Export filtered CSV fetches every matching page. Store exports securely.
- Select Preview / PDF in List view on a proposal, invoice or estimate. Use the browser print dialog to save as PDF. Prices are locked after creation. Check line totals before saving.
- To issue inventory, use Stock movements with a negative quantity, reason and reference. Use a positive quantity for receipts. Reload after a conflict and check the reference before retrying.

## Monthly payroll batches

Open Employees → Payroll as owner or HR. Expand Recurring salaries and monthly drafts. Select a login, effective month, basic pay, allowances and deductions. Save one revision per effective month. To apply a raise, create a later revision. Select the salary month at the top and generate missing drafts. Only enabled accounts with applicable rates qualify. The command never approves or pays salaries. Check the draft list before approval. Export visible month downloads the visible salary records in paise. Handle this file as confidential employee data.

Leave types and half-day entries are manual classifications. They do not calculate entitlement, loss of pay or an automatic deduction.
