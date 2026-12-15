# Backend HTTP contract

Use /api as the prefix. Example GET /api/me. JSON bodies require Content-Type application/json. All GET and PATCH successes use 200. POST succeeds with 201. Send the erp HttpOnly cookie returned by registration or login. It expires after eight hours, uses SameSite Strict and is Secure when NODE_ENV=production. Supply no workspace ID in request bodies.

## Accounts and company

|Method and path|Input and response|
|---|---|
|GET /health|Public database probe. Returns ok|
|POST /auth/register|email, password, workspace. Creates owner and session|
|POST /auth/login|email and password. Returns ok and session cookie|
|POST /auth/logout|Empty JSON object. Revokes current token|
|GET /me|id, email, role, workspace, flows, transitions, fields, choices, parents, required, read, write and moneyKinds|
|GET /members|Owner. List user IDs, emails, roles and enabled flags|
|POST /members|Owner. email, password, optional role. Defaults to staff|
|GET /directory|Owner, HR or finance. Same directory shape|
|PATCH /company|Owner. Replace name, address, registration, phone, email, fiscalStart. Supply empty strings for unused contact fields. Fiscal start is a two-digit month|
|PATCH /company/members/:id|Owner. Supply role and boolean enabled. Owner accounts excluded. Revokes existing sessions|
|GET /hr/self|Own linked employee profile, open assigned tasks, shifts and leave requests|

Email addresses are normalized globally. Password length is 12–128 characters. Workspace names are 1–160 characters. Choose hr, finance, sales or staff for additional users. Do not send real passwords in issue reports.

## Common records

|Endpoint|Contract|
|---|---|
|GET /entries/:kind|Optional page (1–100000), q (title substring), parentId and status. Returns items, total and page. Page size 50, newest first|
|POST /entries/:kind|Required title, optional details, parentId, attributes and amount. Returns created record|
|PATCH /entries/:kind/:id|Body contains only status. Returns updated record|
|PATCH /entries/:kind/:id/content|Replace title, details and attributes with current revision. Amount and parent cannot change. Returns updated record|

GET /me defines parent types and field types. All attributes are strings. Dates use YYYY-MM-DD, datetime-local uses YYYY-MM-DDTHH:mm. Omit unused optional fields. Integers inside attributes are digit strings. Amount is a JSON integer in INR paise and must be positive only for invoice, income, expense, purchase, estimate and expensePlan. Title length is 1–160. Notes allow 2000 characters. A record includes id, workspaceId, authorId, kind, status, revision, created, updated, received, convertedId and the submitted fields.

|Kind|States, first is initial|
|---|---|
|lead|New, Qualified, Won, Lost, Converted via CRM|
|client|Active, Archived|
|project|Planned, Active, Completed|
|task|To do, In progress, Done|
|leave|Requested, Approved, Rejected|
|candidate|Applied, Interview, Hired, Rejected|
|invoice|Draft, Sent, Paid|
|expense|Recorded|
|asset|Available, Assigned|
|goal|Open, Achieved|
|department|Active, Archived|
|team|Active, Archived|
|position|Open, Closed|
|employee|Onboarding, Active, Offboarded|
|holiday|Scheduled, Cancelled|
|appointment|Scheduled, Completed, Cancelled|
|interview|Scheduled, Passed, Rejected|
|shift|Scheduled, Completed, Missed|
|initiative|Planned, Active, Done|
|milestone|Open, Completed|
|comment|Posted|
|vendor|Active, Archived|
|product|Active, Archived|
|estimate|Draft, Sent, Accepted, Declined, Converted via CRM|
|proposal|Draft, Sent, Accepted, Declined|
|income|Recorded|
|document|Draft, Published, Archived|
|policy|Draft, Active, Retired|
|tag|Active, Archived|
|article|Draft, Published, Archived|
|contract|Draft, Signed, Expired|
|expensePlan|Active, Paused, Closed|
|timesheet|Submitted, Approved, Rejected|
|purchase|Draft, Ordered, Received|
|review|Scheduled, Completed|
|eventType|Active, Archived|
|employmentType|Active, Archived|
|level|Active, Archived|

Use transitions returned by /me for status changes. The server also enforces author and role checks. Timesheets, leave, income, expenses and comments do not have content editing. Non-owner task creation assigns the caller. An assignee editing a task must preserve the assignee field. Leave and timesheet decisions are terminal. Sent invoices close through receipts only. A converted record cannot change.

Example POST /api/entries/task (owner)

```json
{"title":"Review campaign","details":"Check client changes","attributes":{"assignee":"78424fc1-a888-4e73-940c-13c90afffc91","priority":"High","due":"2027-01-08"}}
```

Replace all example IDs with the returned user or record IDs. POST /api/entries/leave requires start and end inside attributes. POST /api/entries/timesheet also requires positive minutes. Shifts require an employee parent and start and end. Comments require a task parent.

## Sales and finance

|Endpoint|Role and behavior|
|---|---|
|POST /crm/convert/:id|Empty object. Owner or sales converts Won lead to client. Owner or finance converts Accepted estimate to draft invoice. Returns new entry|
|POST /finance/invoices/:id/receipts|Finance or owner. Positive amount and unique reference. Returns receipt. Invoice must be Sent|
|GET /finance/receipts|Finance or owner. Receipts with invoiceId, amount, reference and created|
|GET /finance/summary?month=2026-12|Finance or owner. Returns monthly receipts, income, expenses, payroll and net, plus current outstanding and employees|
|GET /finance/trial-balance|Finance or owner. Array of account, debit and credit values in paise|
|GET /overview|Role-specific counts with five latest tasks|
|GET /reports|Owner. All-time records grouped by kind and status with count, paise and received|
|GET /activity|Owner. Last 100 business audit events. Each includes actor, entry, action, workspaceId and created|

To record ₹125.50 against an invoice, POST {"amount":12550,"reference":"RCPT-0021"} to its receipts endpoint. Retry only after looking up the reference. Duplicates return 409 and do not increment balances.

## Payroll

GET /payroll returns company payslips for HR, owner and finance. Other accounts see their own non-draft slips, including cancelled records. POST /payroll is available to HR and owner. Each amount is an integer in paise, maximum 1000000000 per component. Base must be positive. Other components default to zero.

```json
{"memberId":"78424fc1-a888-4e73-940c-13c90afffc91","month":"2026-12","base":2000000,"allowances":100000,"bonus":50000,"deductions":80000}
```

The response contains the calculated net of 2070000 paise and Draft status. PATCH /payroll/:id accepts {"status":"Approved"} from owner or {"status":"Cancelled"} from owner or HR for drafts. Only approved slips accept {"status":"Paid","reference":"PAY-0021"} from owner or finance. The system stamps paidAt and records the change. There is no bank API.

## Errors

400 invalid attributes, dates, parent or amount. 401 invalid or suspended account or expired session. 403 insufficient role. 404 unknown resource or missing record within scope. 409 duplicate references, stale revisions or conflicting business state. 415 missing JSON media type. Nest returns a message string or array. Never blindly retry writes after network errors. Check the current state first.

## Security and sessions

GET /security returns the caller's sessions with opaque id, created, expires and current flags plus the latest 30 successful sign-in timestamps. POST /security/revoke accepts {"id":"session-uuid"} and revokes another browser belonging to the caller. POST /security/password takes current and replacement passwords and ends all sessions. Registration and login have a per-process limit of ten attempts per minute per path, peer and normalized email. Password changes have the same limit. A 429 means retry later. This does not provide distributed abuse prevention.

## Itemized documents

POST /entries/invoice and POST /entries/estimate accept an optional lines array of 1–100 items instead of amount. Each requires description, integer quantity and unit in paise. Optional discount is a flat deduction per line in paise. taxBps is a user-entered rate in basis points from 0 to 10000. Round tax to the nearest paisa per discounted line. Supplying an inconsistent amount returns 400.

Example line {"description":"Design","quantity":2,"unit":10000,"discount":1000,"taxBps":1800} yields 22420 paise. New invoices, estimates and proposals receive company-specific numbers and a client contact snapshot. Old records retain their previous fields. Converting an accepted estimate copies lines. The print view uses the current company profile. No statutory tax rules, tax filing or automatic emailing are included.

## Inventory

GET /inventory/:id/movements returns up to 100 recent movements for an owner. POST to the same URL takes {"delta":-3,"reason":"Customer sale","reference":"SALE-120"}. Positive values receive stock. The product must be active. Each reference is unique per workspace. A duplicate or concurrent change returns 409 and an invalid quantity returns 400. Ordinary content edits cannot alter quantity. Set reorderAt as an integer string to show low stock at or below that threshold. Purchase orders do not post stock automatically.

## Effective salary rates and batch drafts

Only HR and owner accounts may access these endpoints. GET /payroll/rates returns revisions in descending effective month order. POST /payroll/rates accepts {"memberId":"78424fc1-a888-4e73-940c-13c90afffc91","effective":"2027-01","base":2000000,"allowances":100000,"deductions":80000}. Rates are in paise. One entry per account and effective month is allowed. Changing a rate does not rewrite existing payslips.

POST /payroll/generate with {"month":"2027-02"} creates missing drafts for enabled logins with an applicable rate. The latest revision effective on or before the selected month wins. Bonus defaults to zero. Drafts are inserted in one transaction with audit events. The response contains created, an integer. Calling this again skips existing non-cancelled slips. A concurrent duplicate may return 409. Refresh before retrying. Review and settlement remain separate actions.

Leave attributes also accept category (Casual, Sick, Paid, Unpaid or Compensatory) and duration (Full day or Half day). Half day requires matching start and end dates. There is no AM/PM split. Approval still treats the date as occupied.
