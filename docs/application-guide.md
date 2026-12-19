# Haberry ERP | Application guide

Haberry Studio · 19 December 2026 · Version 3fd352c

[Printable PDF](application-guide.pdf)

## Contents

1. [Run Haberry ERP locally](#run-haberry-erp-locally)
2. [Find your way around](#find-your-way-around)
3. [Who can do what](#who-can-do-what)
4. [Build the team](#build-the-team)
5. [From enquiry to client](#from-enquiry-to-client)
6. [Quote, invoice and collect](#quote-invoice-and-collect)
7. [Projects, tasks and staff work](#projects-tasks-and-staff-work)
8. [Hiring, shifts and leave](#hiring-shifts-and-leave)
9. [Prepare and settle salaries](#prepare-and-settle-salaries)
10. [Understand monthly cash flow](#understand-monthly-cash-flow)
11. [Inventory, goals and knowledge](#inventory-goals-and-knowledge)
12. [Reports and account security](#reports-and-account-security)
13. [An INR 85,000 client project](#an-inr-85000-client-project)
14. [Current limits and future roles](#current-limits-and-future-roles)

## Run Haberry ERP locally

Use this guide to set up Haberry Studio, test each role and follow a client job from enquiry to payment. The examples use fictional records. Start with a separate test database and sample accounts.

### 01   Connect the backend

In backend/.env, set DATABASE_URL to your MongoDB Atlas URI with the database name, PORT=4000 and LOCAL_HTTP=1. Use a database user with read/write access and allow your current IP in Atlas. Keep the URI private. The application uses Mongoose and initializes indexes at startup.

From the project root, open PowerShell in two terminals. Use Node.js 22 or 24. Run npm install on first setup and after dependency changes.

|Terminal|Commands in order|
|---|---|
|1 / Backend|cd backend   then   npm install   then   npm run start:dev|
|2 / Frontend|cd frontend   then   npm install   then   npm run dev|

Check http://127.0.0.1:4000/api/health for {"ok":true}. Open http://localhost:3000. The frontend forwards /api to port 4000 by default. Only set API_ORIGIN in frontend/.env.local if that address changes.

### 02   Create the workspace

Choose Create your first workspace. Enter Haberry Studio, an owner email and a unique password of 12 to 128 characters. Registration creates a separate company and its owner. Add colleagues through Employees > User accounts so they join the same company.

### 03   Complete the company profile

In Resources > Company settings, enter the name, address, registration details, phone and email. Select April for the example fiscal start month. This field is informational.

> **Note** If startup fails, check backend/.env, Atlas access, credentials and the database name. Restart the backend after editing environment variables. Stop either server with Ctrl+C.


## Find your way around

Use the sidebar or the Go to page selector. Your account role determines which sections appear. The owner sees all five groups.

### Workspace

Overview, My work, Projects, Tasks, Milestones, Task comments, Timesheets, Goals, Initiatives and Reports.

### Sales

Leads, Clients, Proposals, Estimates, Contracts, Appointments and Event types.

### Accounting

Trial balance, Cash flow, Invoices, Payments, Income, Expenses, Recurring expenses and Purchase orders.

### Employees

Payroll, User accounts, Employee profiles, Departments, Teams, Positions, Employee levels, Employment types, Recruitment, Interviews, Reviews, Leave requests, Shifts and Holidays.

### Resources

Account security, Company settings, Equipment, Vendors, Inventory, Documents, Policies, Tags, Help articles and Audit history.

### Working with records

Open a register and choose New record. Fill in the title, linked record and relevant fields. Save, then use Move to for status changes. Search by title or filter by status. Reset filters if a saved item seems missing.

Use List for record actions, Board for moving cards, Calendar for dates and Table to choose columns where available. Views show the current page of up to 50 records. Filtered CSV export retrieves matching pages. Bookmark routes such as /task and /lead.

> **Note** Overview shows counts for your role and five recent tasks. Owners and finance users also see monthly cash figures. My work focuses on your own assignments.


## Who can do what

One web application serves five account roles. A job title such as Team Lead does not change permissions. Use different browser profiles to test users without sharing sessions.

### Role responsibilities

|Role|Main responsibilities|
|---|---|
|Owner|Company, accounts, projects, delegation, approvals and reports|
|HR|Hiring, profiles, shifts, reviews, leave, timesheets and payroll drafts|
|Sales|Leads, clients, proposals, estimates, meetings and contracts|
|Finance|Clients, estimates, invoices, receipts, costs and salary settlement|
|Staff|Personal work, comments, timesheets, leave and own payslips|

### Decision rights

|Action|Who can perform it|
|---|---|
|User access and settings|Owner|
|Manage projects and milestones|Owner|
|Assign work to other people|Owner|
|Manage employee records|Owner and HR|
|Convert a won lead|Owner and sales|
|Convert an accepted estimate|Owner and finance|
|Review leave and timesheets|Owner and HR. HR cannot review its own submissions.|
|Prepare salary drafts|Owner and HR|
|Approve salaries|Owner|
|Record salary payment|Owner and finance|
|Inventory, equipment and audit|Owner|

### Shared visibility

Every role can see shared projects, tasks, milestones, goals, initiatives, holidays and task comments. All can create personal tasks, post comments and submit leave and timesheets. Only the owner or assignee can change an assigned task.

> **Note** HR and finance can see company-wide payroll. Other employees see their own published pay information. Keep sensitive pay and client details out of shared task notes.


## Build the team

Set up the organization before assigning the first project. A login controls access. An employee profile holds employment details. Link the two so personal schedules appear correctly.

### 01   Departments and teams

Under Employees, create departments, then create teams linked to them. A small agency can start with one team per department.

|Department|Example teams or responsibilities|
|---|---|
|Management|Operations and business planning|
|Software Development|Frontend, backend and mobile apps|
|Digital Marketing|SEO, social media and performance marketing|
|Creative|Graphic design and video editing|
|Sales|Business development and client relations|
|Human Resources|Recruitment and employee support|
|Finance|Billing, collections and salaries|

### 02   Positions and employment categories

Create positions such as Full Stack Developer, Designer, Marketing Executive, Accountant and Intern. Link positions to departments. Record employment types such as full-time, part-time, contract or freelance. Levels might include Intern, Junior, Senior and Team Lead.

### 03   Accounts and employee profiles

The owner creates logins in Employees > User accounts. For a trial, create HR, sales, finance and staff logins in addition to the owner. Give each a separate email, password and role.

HR or the owner opens Employee profiles. Add the name, team, contact details, login in Account, joining date, designation, emergency contact, skills, education and experience. Check units before entering hourly, billing or cost rates.

Move the profile from Onboarding to Active. Link shifts and reviews to that profile. Assign tasks to the login account.

> **Note** On departure, mark the profile Offboarded and disable the login separately. Changing account access ends existing sessions. Check that future work has been reassigned.


## From enquiry to client

Suppose Example Eye Hospital requests an INR 80,000 website. Sales owns the enquiry until it becomes a client. The owner and finance team then handle delivery and billing.

### 01   Record and qualify the lead

Open Sales > Leads > New record. Enter contact name, company, email, phone, requirement and source, such as Instagram. Record the follow-up date, expected close and probability, for example 75%.

If the field is labelled dealValuePaise, INR 80,000 equals 8,000,000 paise. Follow the units on the form.

Move New to Qualified after confirming scope and budget. If the opportunity falls through, mark Lost. If confirmed, mark Won and select Convert to client. Verify the client appears in Clients and the lead shows Converted.

### 02   Schedule client conversations

Use Event types to define Discovery call, Consultation, Proposal review or Payment follow-up. Create an Appointment and choose the event type. Track Scheduled, Completed or Cancelled. Record follow-ups manually.

### 03   Complete the client record

Check the company, contact information, billing and shipping addresses and payment terms. Confirm these before preparing documents. Client records can be Active or Archived.

### 04   Prepare the proposal and contract

Create a proposal linked to the client. Describe scope, deliverables and terms. Record Draft, Sent, Accepted or Declined according to the decision.

Under Contracts, select the client, enter start and end dates and record the agreement. Typical examples include a website build, annual maintenance, monthly marketing or software support. Track Draft, Signed and Expired.

> **Note** The team handles sending documents and collecting signatures externally. A status change records the business event. It does not email a document or sign a contract.


## Quote, invoice and collect

Sales or finance creates an estimate against the client. Enter quantities, rupee unit prices, discounts and optional tax percentages. Check the total before saving.

|Illustrative website estimate|INR|
|---|---|
|UI/UX design|15,000|
|Frontend development|25,000|
|Backend development|25,000|
|SEO setup|5,000|
|Deployment|10,000|
|Total before any discounts or tax|80,000|

### 01   Confirm the estimate

Move the estimate from Draft to Sent and record Accepted or Declined. In List view use Preview / PDF and the browser print dialog to save a copy. Billing documents receive numbers automatically. Check client details, linked records and prices before saving because ordinary edits cannot change all of them.

### 02   Create the invoice

Finance or the owner selects Convert to invoice on the accepted estimate. Open Accounting > Invoices and review the new Draft. Alternatively, create an invoice directly for a client. Send it externally and mark it Sent in the ERP.

### 03   Record each receipt

Enter the amount received under the sent invoice, supply a unique receipt reference and choose Add receipt. Check Accounting > Payments after each entry.

|Receipt|Remaining balance|
|---|---|
|INR 30,000 advance / UPI-001|INR 50,000|
|INR 20,000 instalment / BANK-002|INR 30,000|
|INR 30,000 final / BANK-003|INR 0. The invoice becomes Paid automatically.|

> **Note** After a network error, check Payments before trying again. Never duplicate an invoice receipt under Income. Refunds and automatic delivery are outside the current workflow.


## Projects, tasks and staff work

For a website build, the owner creates a project, links it to the client and adds the scope. Move Planned to Active when work starts. Close it as Completed after reviewing delivery.

### 01   Define milestones

Open Workspace > Milestones. Select the project and create a record for each checkpoint. Mark milestones Completed once reviewed.

|Example target|Checkpoint|
|---|---|
|Day 2 / Day 7|Requirements collected / UI design approved|
|Day 14 / Day 21|Frontend ready / backend ready|
|Day 26 / Day 30|Testing complete / deployment complete|

### 02   Assign the work

In Tasks, select New record. Choose the project and employee login. Add the description, due date, priority, labels, estimated minutes, size and issue type where relevant. The owner can assign work to others.

|Example task|Assignee and priority|
|---|---|
|Design homepage|Designer / High|
|Build homepage and service pages|Developer / High|
|Write content and research keywords|Content writer and SEO specialist, one task each|
|Configure deployment and run QA|Owner and developer, one task each|

### 03   Work as the employee

Open My work to check the profile, open assignments, shifts and leave. Move an assigned task from To do to In progress. Under Task comments, select the task and post an update such as "Homepage ready. Waiting for final banners." Move it to Done when delivered. It leaves the personal open list and stays in Tasks.

### 04   Submit time

In Timesheets, select the project, start and end dates and minutes worked. Four hours equals 240 minutes. HR or the owner approves or rejects the submission. Time is entered manually. There is no screenshot, idle-time or desktop monitoring.


## Hiring, shifts and leave

HR manages employee records. The owner controls login creation and access. Complete both parts when onboarding a hire.

### Recruitment

1. Open Employees > Positions. Create an opening linked to a department.

2. In Recruitment, add the candidate, contact details, application source, education, experience, skills, technologies and resume URL.

3. Move Applied to Interview. Create an interview linked to the candidate, then record Scheduled, Passed or Rejected.

4. Mark the candidate Hired or Rejected. For a hire, ask the owner to create the login. HR then creates and links the employee profile.

### Shifts and reviews

Link each shift to an employee profile and enter the applicable dates. Record working hours in the available schedule details. Track Scheduled, Completed or Missed. Employees can check their shifts in My work.

Create reviews against employees. Schedule the discussion, record feedback and mark it Completed. Maintain the holiday calendar under Holidays and cancel entries when plans change.

### Leave requests

Employees open Leave requests, enter inclusive start and end dates and provide the reason. Split a request across calendar years into separate entries. A request covering 30 December to 2 January needs one entry for each year.

HR or the owner checks Requested entries, then chooses Approved or Rejected. The system checks overlapping approved leave. HR must send its own requests to the owner for review.

### Manual checks

Leave categories and half days are manual classifications. Track allowances, monthly credits, holidays and any loss of pay separately. The shift register does not calculate biometric attendance, late arrivals or salary deductions.

> **Note** A login alone does not create an employee profile. If My work shows no shift, check the profile's Account link and confirm the shift belongs to that profile.


## Prepare and settle salaries

Open Employees > Payroll and select the salary month. HR or the owner prepares drafts. The owner approves them, and finance or the owner records external payments.

### Set recurring rates

Expand Recurring salaries and monthly drafts. Select the employee login, effective month, basic pay, allowances and deductions. Save a revision for each change. To give a raise, create a new revision effective in a later month.

Generate missing drafts for the selected month. The latest applicable rate is used for each enabled account. Check the list before proceeding. One active slip is allowed per employee per month.

### Prepare an individual salary

Use Prepare salary to enter an individual draft. The following amounts are in rupees.

|Component|Example calculation|
|---|---|
|Basic pay|20,000|
|Allowances|+ 2,000|
|Bonus|+ 3,000|
|Deductions|- 1,000|
|Net salary|24,000|

### Approve and record payment

The owner checks the month, employee and amounts. Cancel an incorrect draft before preparing a replacement. Once approved, pay through the bank or UPI outside the ERP. Record the payment reference to mark the slip Paid.

Employees select the same month to view and print approved or paid slips. Use the browser print dialog for PDF. Treat salary exports as confidential. Export visible month uses paise.

### Monthly reconciliation

A developer at INR 24,000, designer at INR 18,000, marketer at INR 20,000 and intern at INR 12,000 total INR 74,000. Compare the paid slips with actual transfers.

> **Note** Check before approval. The ERP has no approved-payment reversal, automatic bank transfer, unattended payroll run, statutory PF/ESI/TDS calculation or return filing.


## Understand monthly cash flow

Finance or the owner maintains receipts, other income, expenses and payroll payments. Choose the month in Accounting > Cash flow. The monthly calculation uses UTC.

### Record money once

Payments lists invoice receipts. Use Income only for additional funds such as consulting fees that have not been counted as invoice receipts. Link relevant expenses to the project.

Under Recurring expenses, maintain the supplier, frequency and next due date. Create the actual expense manually when it occurs. A planned subscription does not automatically post an expense.

### Example expense breakdown

|Monthly cost|INR|
|---|---|
|Hosting and software subscriptions|3,000 + 4,000|
|Internet and office rent|1,500 + 12,000|
|Marketing and travel|10,000 + 3,500|
|Total expenses|34,000|

### Reconcile the month

|Cash flow item|INR|
|---|---|
|Invoice collections|2,00,000|
|Other income|20,000|
|Cash received|2,20,000|
|Operating expenses|- 34,000|
|Net salaries paid|- 74,000|
|Net cash flow|1,12,000|

### Read the figures correctly

Outstanding invoices and active employee counts are current snapshots. A positive cash balance for the month does not establish accounting profit. Trial balance derives eight account balances with zero opening balances.

> **Note** Use separate accounting review for opening balances, journals, tax invoices, GST filing, reconciliation and period close. The ERP does not provide a full general ledger.


## Inventory, goals and knowledge

Finance manages vendors and purchases with the owner. The owner records inventory and equipment movements.

### Purchasing and stock

Create a supplier under Resources > Vendors. Record contact details. Link a purchase order to the vendor and move Draft to Ordered to Received. Record the stock separately in Inventory.

Add products with opening quantities. In Stock movements use a positive quantity for receipts and a negative quantity for issues. Supply the reason and a unique reference. After a conflict, reload and check the reference before repeating the action.

|Product|Opening / issued / remaining|
|---|---|
|Mouse|10 / 4 / 6|
|Keyboard|8 / 3 / 5|
|Headphones|6 / 2 / 4|
|Monitor|5 / 2 / 3|

### Equipment

Track individual items under Equipment. Assign a laptop to a developer, a camera to a video editor or a monitor to a designer. Keep a spare laptop Available. Record the custodian separately from product stock.

### Goals and initiatives

In Workspace > Goals, set a target such as INR 5,00,000 revenue, ten new clients, five website projects, five marketing retainers or twenty PlayLedger customers.

Create initiatives linked to the goal. For ten new clients, contact 100 businesses, run Meta campaigns, publish case studies and arrange meetings. Update progress manually and mark the goal Achieved after checking results.

### Documents, policies and help

Use Documents for agreements and proposal references. HR or the owner maintains policies such as leave, confidentiality, remote work and internships. Use Help articles for submission instructions and development procedures. Maintain tags as needed.

> **Note** These registers hold links, notes and publication states. Store the underlying files separately and check who has access to each shared link.


## Reports and account security

Use the owner account for company-wide checks. Give each colleague an individual login so business updates can be attributed to the person who made them.

### Reports and exports

Workspace > Reports groups records by type and status. Export CSV to review totals. Report amounts are in paise. Divide by 100 for rupees. For example, 8500000 paise equals INR 85,000.

Resources > Audit history shows the latest 100 recorded business changes, including creation, status changes, access updates, payroll activity and payments. It is a recent activity view with limited history.

### Account security

Each user opens Resources > Account security to review recent sign-ins and sessions. Revoke an unfamiliar session. Changing the password signs the account out everywhere. Sessions expire after eight hours.

Keep access credentials separate. There is no self-service password recovery, MFA or single sign-on in this version.

### Suggested operating day

|Time|Owner or team action|
|---|---|
|09:00|Owner checks outstanding work and dashboard totals.|
|09:15|HR reviews shifts, leave and pending timesheets.|
|09:30|Owner assigns work and confirms priorities.|
|10:00|Staff starts assigned tasks and flags blockers.|
|10:30|Sales checks follow-ups and schedules meetings.|
|11:00|Finance reviews unpaid invoices and incoming receipts.|
|14:00|Sales updates proposals and the pipeline.|
|16:00|Owner checks milestones and delivery risks.|
|17:30|Staff posts updates and submits timesheets.|
|18:00|HR reviews employee submissions.|
|18:30|Owner checks completed work and cash flow.|

> **Note** This schedule is an example for Haberry Studio. The ERP does not automatically schedule these reviews.


## An INR 85,000 client project

Use a sample skincare brand to test the full workflow. Start with one owner and four test accounts covering HR, sales, finance and staff. Keep a separate browser profile for each role.

### 01   Win the work

Sales records the enquiry in Leads, schedules a discovery appointment and records the outcome. Mark the deal Won and convert it to a client. Confirm the billing address and payment terms.

Prepare a proposal and an INR 85,000 estimate for the e-commerce website. Record acceptance and save the contract against the client.

### 02   Collect the advance

Finance converts the accepted estimate into an invoice. Check the client and amount, send it externally and mark Sent. Record an INR 35,000 receipt with a unique reference. Verify INR 50,000 remains due.

### 03   Deliver the website

The owner creates the project and milestones. Assign three tasks covering UI design, frontend and backend development. For a single test employee, assign all three to that login.

Sign in as staff. Check My work, move a task into progress, comment on it, complete it and reload the page. Confirm it remains Done in Tasks and leaves the personal open list. Submit project time and have HR approve it.

### 04   Close and reconcile

Finance records the project hosting expense. The owner reviews delivery and marks the project Completed. Finance records the remaining INR 50,000 with a different reference. Confirm the invoice shows Paid and Payments lists both receipts.

HR prepares a draft payslip. The owner approves it. Finance records the external payment reference. Staff checks the personal payslip. The owner checks cash flow, reports and audit history.

> **Note** Expected outcome: one client, one project, three tasks, one paid invoice, two receipts totalling INR 85,000 and one paid salary. Leave Income unchanged for this invoice.


## Current limits and future roles

The current workspace has five roles. The following additions are planning suggestions. They are not available as selectable account roles or guaranteed release commitments.

### Proposed additions

|Possible role|Purpose|
|---|---|
|Platform super admin|Manage companies, subscriptions and platform settings.|
|Project manager|Delegate work, coordinate delivery and manage dependencies.|
|Client|View project progress, approve work and make payments.|

### Capabilities still to plan

|Area|Remaining work|
|---|---|
|Organization|Multiple branches, company switching and custom permissions|
|Projects|Dependencies, advanced scheduling and file attachments|
|People|Offer letters, automated onboarding and leave accrual|
|Attendance|Clock-in, breaks, late attendance and automatic deductions|
|Payroll|Statutory deductions, payouts and payment reversals|
|Finance|GST workflows, journals, bank reconciliation and refunds|
|Sales|Email and WhatsApp sync, automatic follow-ups|
|Communication|Notifications, internal chat and mentions|
|Files|Upload, storage and document sharing|
|Automation|Scheduled invoices, expenses and recurring tasks|
|Analytics|Project profitability, utilization and automated KPIs|
|Security|MFA, password recovery and single sign-on|

### Before using live data

Review permissions using separate accounts. Check the database backup and recovery process, verify exported amounts and have payroll and accounting reviewed. Keep live client and salary data out of test environments.

> **Note** Guide scope: HaberryERP main at 3fd352c, 19 December 2026. Examples illustrate manual actions and expected outcomes. Feature availability can change in later revisions.

