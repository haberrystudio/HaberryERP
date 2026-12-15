# Permission and workflow guide

## Roles

|Role|Additional permissions|
|---|---|
|staff|Personal payslips after approval, assigned work, manual timesheets, leave and shared work lists|
|hr|Employee records, teams, positions, recruiting, reviews, shifts, holidays, HR policies, leave decisions and payroll preparation|
|sales|Leads, clients, proposals, estimates, contract and appointment records, lead conversion|
|finance|Clients, suppliers, purchase orders, invoices, estimates, receipts, expenses, income, salary settlement and financial summaries|
|owner|All workflows, account management, workspace settings, company-wide reporting and salary approval|

Every role has the base employee views. HR and finance can read the payroll register across the company. Choose roles carefully. Updating access invalidates existing sessions. Offboarding an employee profile alone does not suspend login. Disable the corresponding account explicitly.

## People

Create a department, then a team, then an employee profile. Set account to link it to a login. Set the employee status to Active to include it in the current employee count. A shift references a profile. A task assignee references a login. These IDs are different. My work excludes completed tasks. Comments are separate task-linked records.

Leave dates are inclusive. Split requests across calendar years. The approver cannot approve overlapping leave for a given account. HR must send its own requests to the owner. Owners can decide their own requests. There is no automatic holiday exclusion or entitlement calculation. Timesheets are manually submitted minutes over a period and never read desktop activity.

## Salary

Create one draft per calendar month manually or generate missing drafts from salary revisions. Base, allowances and bonus are gross earnings. Net pay equals gross earnings minus deductions entered by HR. A cancelled draft remains in history. Approved and paid slips become visible to the corresponding employee. Record only a reference for a payment already made externally. Payment references must be unique per company. There is no automatic settlement, tax filing, salary proration, reversal or statutory calculation.

## Sales and accounting

Win a lead to enable conversion. A new client inherits its contact fields. Accept an estimate to enable invoice creation. In each case the source becomes Converted and stores the new ID. Subsequent conversion is rejected. Sent is a manual state. The customer does not receive an email. A partial receipt leaves the invoice Sent. The final receipt closes it.

Monthly cash uses UTC record creation for receipts, other income and expenses, and the paid timestamp for salaries. The fiscal start setting is metadata. Outstanding invoices and active headcount are current snapshots. Enter non-invoice income only in Income. Do not enter invoice collections again. Do not duplicate payroll under Expenses.

Trial balance derives eight accounts from operational totals, assuming zero opening balances. Sent invoices recognize sales and receivables. Receipts move amounts from receivables into cash. Expense records reduce cash. Approved gross compensation creates salary and deduction liabilities, and salary payment reduces cash and salary payable. Deductions remain outstanding. These projections omit tax, adjustments, depreciation, bank reconciliation and closing journals. Do not use them for statutory accounts.
