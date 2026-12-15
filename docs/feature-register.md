# Haberry ERP implementation register

The original comparison contained 782 rows. These include repeated capabilities, India-specific additions, infrastructure checks and 19 deliberate exclusions. They are not 782 unique upstream features. The original column records the December 16 comparison against 86c87b2. The current column tracks source changes through ae34521. No runtime pass is implied.

|Current classification|Rows|Interpretation|
|---|---:|---|
|Source|302|A corresponding code path was identified. This includes simple record fields.|
|Partial|65|Some steps or manual alternatives exist.|
|Missing|393|Still outstanding.|
|Excluded|19|Desktop, employee monitoring and AI scope exclusions.|
|Unverified|3|Build success, Docker execution and production readiness.|

Board, calendar and configurable table views operate on the loaded page. CSV export fetches filtered pages. Contact and skill fields do not implement separate master records. Browser PDF printing requires the user's print dialog. Tax rates are supplied manually. Leave labels do not enforce balances or accrual. Payroll batches require a person to initiate them.

[Setup](framework-setup.md) · [API](api.md) · [User guide](user-guide.md) · [Gauzy reference](https://github.com/ever-co/gauzy)

## 1. Authentication and security

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|001|User registration|Source|Source|—|
|002|User login|Source|Source|—|
|003|User logout|Source|Source|—|
|004|Password hashing|Source|Source|—|
|005|Session management|Source|Source|—|
|006|Session expiration|Source|Source|—|
|007|Account suspension|Source|Source|—|
|008|Role-based access|Source|Source|—|
|009|Multi-tenant data isolation|Source|Source|—|
|010|Business audit history|Partial|Partial|—|
|011|Forgot password|Missing|Missing|—|
|012|Reset password|Missing|Missing|—|
|013|Change password|Missing|Source|[e9e43af](https://github.com/haberrystudio/HaberryERP/commit/e9e43af)|
|014|Email verification|Missing|Missing|—|
|015|Two-factor authentication|Missing|Missing|—|
|016|Google login|Missing|Missing|—|
|017|Social authentication|Missing|Missing|—|
|018|Single sign-on|Missing|Missing|—|
|019|User invitations|Missing|Missing|—|
|020|Login history|Missing|Source|[e9e43af](https://github.com/haberrystudio/HaberryERP/commit/e9e43af)|
|021|Active session management|Missing|Source|[e9e43af](https://github.com/haberrystudio/HaberryERP/commit/e9e43af)|
|022|Custom permissions|Missing|Missing|—|
|023|Custom roles|Missing|Missing|—|
|024|API keys|Missing|Missing|—|
|025|OAuth applications|Missing|Missing|—|
|026|Account deletion requests|Missing|Missing|—|

## 2. Dashboard

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|027|Main dashboard|Source|Source|—|
|028|Role-based dashboard|Source|Source|—|
|029|Employee count|Source|Source|—|
|030|Project count|Source|Source|—|
|031|Task count|Source|Source|—|
|032|Client count|Source|Source|—|
|033|Invoice count|Source|Source|—|
|034|Recent tasks|Source|Source|—|
|035|Income overview|Source|Source|—|
|036|Expense overview|Source|Source|—|
|037|Monthly cash flow|Source|Source|—|
|038|Outstanding payments|Source|Source|—|
|039|Salary expenditure|Source|Source|—|
|040|Financial charts|Partial|Partial|—|
|041|Date filters|Partial|Partial|—|
|042|Gauzy dashboard layout|Partial|Partial|—|
|043|Employee performance overview|Missing|Missing|—|
|044|Project profitability|Missing|Missing|—|
|045|Client profitability|Missing|Missing|—|
|046|Employee profitability|Missing|Missing|—|
|047|Custom dashboard widgets|Missing|Missing|—|
|048|Drag-and-drop dashboard|Missing|Missing|—|
|049|Saved dashboards|Missing|Missing|—|
|050|Real-time dashboard updates|Missing|Missing|—|

## 3. Company and organisation management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|051|Company registration|Source|Source|—|
|052|Company name|Source|Source|—|
|053|Company address|Source|Source|—|
|054|Company email and phone|Source|Source|—|
|055|Company registration information|Source|Source|—|
|056|Department management|Source|Source|—|
|057|Designations and positions|Source|Source|—|
|058|Employment types|Source|Source|—|
|059|Employee levels|Source|Source|—|
|060|Company holidays|Source|Source|—|
|061|Company settings|Partial|Partial|—|
|062|Financial year configuration|Partial|Partial|—|
|063|Team management|Partial|Partial|—|
|064|Company policies|Partial|Partial|—|
|065|Company documents|Partial|Partial|—|
|066|Multiple companies under one account|Missing|Missing|—|
|067|Organisation switching|Missing|Missing|—|
|068|Multiple branches|Missing|Missing|—|
|069|Organisation hierarchy chart|Missing|Missing|—|
|070|Company logo upload|Missing|Missing|—|
|071|Company branding|Missing|Missing|—|
|072|Working-hour configuration|Missing|Missing|—|
|073|Weekly working-day configuration|Missing|Missing|—|
|074|Organisation currency settings|Missing|Missing|—|
|075|Organisation language settings|Missing|Missing|—|
|076|Organisation awards|Missing|Missing|—|
|077|Organisation public profile|Missing|Missing|—|
|078|Organisation-specific feature controls|Missing|Missing|—|
|079|Company-wide announcements|Missing|Missing|—|
|080|Team joining requests|Missing|Missing|—|

## 4. Employee management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|081|Employee account creation|Source|Source|—|
|082|Employee directory|Source|Source|—|
|083|Employee contact details|Source|Source|—|
|084|Joining date|Source|Source|—|
|085|Employee designation|Source|Source|—|
|086|Employee team assignment|Source|Source|—|
|087|Employee login linking|Source|Source|—|
|088|Employee status|Source|Source|—|
|089|Active and inactive employees|Source|Source|—|
|090|Employee shift scheduling|Source|Source|—|
|091|Employee assigned tasks|Source|Source|—|
|092|Employee salary records|Source|Source|—|
|093|Employee payslips|Source|Source|—|
|094|Employee leave requests|Source|Source|—|
|095|Employee profiles|Partial|Partial|—|
|096|Employee onboarding status|Partial|Partial|—|
|097|Employee offboarding|Partial|Partial|—|
|098|Employee self-service|Partial|Partial|—|
|099|Employee performance reviews|Partial|Partial|—|
|100|Personal information management|Partial|Partial|—|
|101|Employee ID generation|Missing|Missing|—|
|102|Profile picture upload|Missing|Missing|—|
|103|Emergency contacts|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|104|Bank account details|Missing|Missing|—|
|105|Employee identity documents|Missing|Missing|—|
|106|Employee document uploads|Missing|Missing|—|
|107|Employment contracts|Missing|Missing|—|
|108|Employee skills|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|109|Employee education|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|110|Employee experience|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|111|Employee hourly rates|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|112|Employee billing rates|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|113|Employee cost rates|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|114|Employee salary revision history|Missing|Source|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|115|Employee awards|Missing|Missing|—|
|116|Employee recurring expenses|Missing|Missing|—|
|117|Employee availability|Missing|Missing|—|
|118|Employee public profile|Missing|Missing|—|
|119|Employee notification preferences|Missing|Missing|—|
|120|Employee birthdays and anniversaries|Missing|Missing|—|
|121|Employee resignation workflow|Missing|Missing|—|
|122|Exit clearance|Missing|Missing|—|
|123|Full and final settlement|Missing|Missing|—|

## 5. HR and leave management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|124|Dedicated HR role|Source|Source|—|
|125|HR-specific permissions|Source|Source|—|
|126|Employee management access|Source|Source|—|
|127|Leave application|Source|Source|—|
|128|Leave approval|Source|Source|—|
|129|Leave rejection|Source|Source|—|
|130|Leave date validation|Source|Source|—|
|131|Overlapping leave prevention|Source|Source|—|
|132|Leave history|Source|Source|—|
|133|Employee shift records|Source|Source|—|
|134|Holiday management|Source|Source|—|
|135|Manual timesheet approval|Source|Source|—|
|136|HR policy records|Partial|Partial|—|
|137|Approval workflows|Partial|Partial|—|
|138|Leave categories|Missing|Source|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|139|Casual leave|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|140|Sick leave|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|141|Paid leave|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|142|Unpaid leave|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|143|Leave balance management|Missing|Missing|—|
|144|Automatic leave accrual|Missing|Missing|—|
|145|Leave carry-forward|Missing|Missing|—|
|146|Leave encashment|Missing|Missing|—|
|147|Half-day leave|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|148|Compensatory leave|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|149|Leave calendar|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|150|Multi-level approvals|Missing|Missing|—|
|151|Configurable approval policies|Missing|Missing|—|
|152|Manual attendance register|Missing|Missing|—|
|153|Attendance corrections|Missing|Missing|—|
|154|Overtime calculation|Missing|Missing|—|
|155|Attendance-based salary calculation|Missing|Missing|—|
|156|Automatic holiday exclusions|Missing|Missing|—|

## 6. Salary and payroll management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|157|Monthly payroll|Source|Source|—|
|158|Employee salary preparation|Source|Source|—|
|159|Basic salary|Source|Source|—|
|160|Allowances|Source|Source|—|
|161|Bonuses|Source|Source|—|
|162|Deductions|Source|Source|—|
|163|Net salary calculation|Source|Source|—|
|164|Salary drafts|Source|Source|—|
|165|Salary approval|Source|Source|—|
|166|Salary draft cancellation|Source|Source|—|
|167|Salary payment recording|Source|Source|—|
|168|Payment reference|Source|Source|—|
|169|Duplicate salary prevention|Source|Source|—|
|170|Salary history|Source|Source|—|
|171|Employee payslip access|Source|Source|—|
|172|Printable payslips|Source|Source|—|
|173|Payroll role restrictions|Source|Source|—|
|174|Salary payable calculation|Source|Source|—|
|175|Recurring salary structure|Missing|Source|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|176|Automatic monthly payroll generation|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|177|Bulk payroll processing|Missing|Source|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|178|Salary increment management|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|179|Salary revision history|Missing|Source|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|180|Salary advances|Missing|Missing|—|
|181|Employee loans|Missing|Missing|—|
|182|Reimbursements|Missing|Missing|—|
|183|Overtime payments|Missing|Missing|—|
|184|Leave-based deductions|Missing|Missing|—|
|185|Salary proration|Missing|Missing|—|
|186|Payroll frequency configuration|Missing|Missing|—|
|187|Automated bank transfers|Missing|Missing|—|
|188|Payroll reversal|Missing|Missing|—|
|189|Automatic payslip emailing|Missing|Missing|—|
|190|Payroll export|Missing|Source|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|

## 7. Recruitment and applicant tracking

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|191|Job positions|Source|Source|—|
|192|Candidate creation|Source|Source|—|
|193|Candidate contact information|Source|Source|—|
|194|Candidate status management|Source|Source|—|
|195|Interview scheduling|Source|Source|—|
|196|Interview results|Source|Source|—|
|197|Candidate-to-position linking|Source|Source|—|
|198|Recruitment pipeline|Partial|Partial|—|
|199|Public job openings|Missing|Missing|—|
|200|Application forms|Missing|Missing|—|
|201|Resume upload|Missing|Missing|—|
|202|Candidate documents|Missing|Missing|—|
|203|Candidate education|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|204|Candidate experience|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|205|Candidate skills|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|206|Candidate technologies|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|207|Candidate personal qualities|Missing|Missing|—|
|208|Candidate source tracking|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|209|Candidate screening tasks|Missing|Missing|—|
|210|Interviewer assignment|Missing|Missing|—|
|211|Interview feedback|Missing|Missing|—|
|212|Candidate scoring|Missing|Missing|—|
|213|Interview criteria ratings|Missing|Missing|—|
|214|Offer letter generation|Missing|Missing|—|
|215|Offer acceptance workflow|Missing|Missing|—|
|216|Automatic candidate-to-employee conversion|Missing|Missing|—|
|217|Recruitment email templates|Missing|Missing|—|
|218|Recruitment analytics|Missing|Missing|—|

## 8. Project management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|219|Project creation|Source|Source|—|
|220|Project editing|Source|Source|—|
|221|Project status|Source|Source|—|
|222|Project start and end dates|Source|Source|—|
|223|Client-linked projects|Source|Source|—|
|224|Project budget field|Source|Source|—|
|225|Project milestones|Source|Source|—|
|226|Project-linked tasks|Source|Source|—|
|227|Project-linked expenses|Source|Source|—|
|228|Project-linked timesheets|Source|Source|—|
|229|Project descriptions|Source|Source|—|
|230|Project search|Source|Source|—|
|231|Project filters|Source|Source|—|
|232|Project team assignment|Missing|Missing|—|
|233|Multiple project members|Missing|Missing|—|
|234|Project manager assignment|Missing|Missing|—|
|235|Project modules|Missing|Missing|—|
|236|Project phases|Missing|Missing|—|
|237|Project templates|Missing|Missing|—|
|238|Project duplication|Missing|Missing|—|
|239|Project attachments|Missing|Missing|—|
|240|Project discussions|Missing|Missing|—|
|241|Project progress calculation|Missing|Missing|—|
|242|Project timeline|Missing|Missing|—|
|243|Project Gantt chart|Missing|Missing|—|
|244|Project budget utilisation|Missing|Missing|—|
|245|Project profitability|Missing|Missing|—|
|246|Project billing configuration|Missing|Missing|—|
|247|Client project access|Missing|Missing|—|
|248|Project permissions|Missing|Missing|—|
|249|Project-specific task settings|Missing|Missing|—|
|250|Project archival|Missing|Missing|—|
|251|Project analytics|Missing|Missing|—|

## 9. Task management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|252|Task creation|Source|Source|—|
|253|Task editing|Source|Source|—|
|254|Task title and description|Source|Source|—|
|255|Employee task assignment|Source|Source|—|
|256|Task priority|Source|Source|—|
|257|Task due dates|Source|Source|—|
|258|Task status|Source|Source|—|
|259|Task completion|Source|Source|—|
|260|Project assignment|Source|Source|—|
|261|Task comments|Source|Source|—|
|262|Personal task dashboard|Source|Source|—|
|263|Task search|Source|Source|—|
|264|Task filtering|Source|Source|—|
|265|Task pagination|Source|Source|—|
|266|Task editing permissions|Source|Source|—|
|267|Kanban board|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|268|Drag-and-drop tasks|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|269|Calendar view|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|270|Table view with configurable columns|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|271|Subtasks|Missing|Missing|—|
|272|Task dependencies|Missing|Missing|—|
|273|Multiple assignees|Missing|Missing|—|
|274|Task attachments|Missing|Missing|—|
|275|Task checklists|Missing|Missing|—|
|276|Task mentions|Missing|Missing|—|
|277|Task labels|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|278|Custom task statuses|Missing|Missing|—|
|279|Custom task priorities|Missing|Missing|—|
|280|Task size|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|281|Task estimation|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|282|Task issue types|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|283|Task versioning|Missing|Missing|—|
|284|Task templates|Missing|Missing|—|
|285|Recurring tasks|Missing|Missing|—|
|286|Task duplication|Missing|Missing|—|
|287|Linked issues|Missing|Missing|—|
|288|Task automation|Missing|Missing|—|
|289|Task reminders|Missing|Missing|—|
|290|Task notifications|Missing|Missing|—|
|291|Task watchers|Missing|Missing|—|
|292|Task-specific change history|Missing|Missing|—|
|293|Sprint management|Missing|Missing|—|
|294|Sprint backlog|Missing|Missing|—|
|295|Daily planning|Missing|Missing|—|

## 10. CRM and lead management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|296|Dedicated sales role|Source|Source|—|
|297|Lead creation|Source|Source|—|
|298|Lead editing|Source|Source|—|
|299|Lead name|Source|Source|—|
|300|Lead email|Source|Source|—|
|301|Lead phone number|Source|Source|—|
|302|Lead company|Source|Source|—|
|303|Lead notes|Source|Source|—|
|304|Lead status|Source|Source|—|
|305|Lead qualification|Source|Source|—|
|306|Won and lost leads|Source|Source|—|
|307|Lead-to-client conversion|Source|Source|—|
|308|Duplicate conversion prevention|Source|Source|—|
|309|Lead search and filtering|Source|Source|—|
|310|Sales pipeline|Partial|Partial|—|
|311|Deal management|Missing|Missing|—|
|312|Deal value|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|313|Deal probability|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|314|Expected closing date|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|315|Multiple sales pipelines|Missing|Missing|—|
|316|Custom pipeline stages|Missing|Missing|—|
|317|Drag-and-drop pipeline|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|318|Lead source tracking|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|319|Lead assignment|Missing|Missing|—|
|320|Lead follow-ups|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|321|Follow-up reminders|Missing|Missing|—|
|322|Call history|Missing|Missing|—|
|323|Communication timeline|Missing|Missing|—|
|324|Email integration|Missing|Missing|—|
|325|Lead activity history|Missing|Missing|—|
|326|Lead scoring rules|Missing|Missing|—|
|327|Sales forecasting|Missing|Missing|—|
|328|Conversion analytics|Missing|Missing|—|
|329|Lead import|Missing|Missing|—|
|330|Lead export|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|

## 11. Client and contact management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|331|Client creation|Source|Source|—|
|332|Client editing|Source|Source|—|
|333|Client contact information|Source|Source|—|
|334|Client address|Source|Source|—|
|335|Client status|Source|Source|—|
|336|Client archive|Source|Source|—|
|337|Client-linked projects|Source|Source|—|
|338|Client-linked invoices|Source|Source|—|
|339|Client-linked estimates|Source|Source|—|
|340|Client-linked proposals|Source|Source|—|
|341|Client-linked contracts|Source|Source|—|
|342|Vendor management|Source|Source|—|
|343|Client search|Source|Source|—|
|344|Multiple contact persons|Missing|Missing|—|
|345|Contact groups|Missing|Missing|—|
|346|Multiple billing addresses|Missing|Missing|—|
|347|Multiple shipping addresses|Missing|Missing|—|
|348|Client document uploads|Missing|Missing|—|
|349|Client communication history|Missing|Missing|—|
|350|Client-specific payment terms|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|351|Client outstanding statement|Missing|Missing|—|
|352|Client transaction history page|Missing|Missing|—|
|353|Client-specific profitability|Missing|Missing|—|
|354|Client-specific budgets|Missing|Missing|—|
|355|Client portal|Missing|Missing|—|
|356|Client login|Missing|Missing|—|
|357|Client approval workflows|Missing|Missing|—|
|358|Client public forms|Missing|Missing|—|
|359|Client-specific permissions|Missing|Missing|—|

## 12. Sales, proposals and contracts

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|360|Proposal creation|Source|Source|—|
|361|Proposal status|Source|Source|—|
|362|Proposal acceptance status|Source|Source|—|
|363|Proposal rejection status|Source|Source|—|
|364|Estimate creation|Source|Source|—|
|365|Estimate amount|Source|Source|—|
|366|Estimate validity date|Source|Source|—|
|367|Estimate approval status|Source|Source|—|
|368|Estimate-to-invoice conversion|Source|Source|—|
|369|Contract records|Source|Source|—|
|370|Contract start and end dates|Source|Source|—|
|371|Contract status|Source|Source|—|
|372|Professional proposal builder|Missing|Missing|—|
|373|Proposal templates|Missing|Missing|—|
|374|Proposal PDF generation|Missing|Partial|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|375|Proposal emailing|Missing|Missing|—|
|376|Proposal version history|Missing|Missing|—|
|377|Estimate line items|Missing|Source|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|378|Estimate PDF generation|Missing|Partial|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|379|Estimate email history|Missing|Missing|—|
|380|Digital signatures|Missing|Missing|—|
|381|Contract document generation|Missing|Missing|—|
|382|Contract renewal reminders|Missing|Missing|—|
|383|Sales orders|Missing|Missing|—|
|384|Automated quotation numbering|Missing|Source|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|

## 13. Invoicing and billing

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|385|Invoice creation|Source|Source|—|
|386|Client-linked invoices|Source|Source|—|
|387|Invoice reference|Source|Source|—|
|388|Invoice amount|Source|Source|—|
|389|Invoice due date|Source|Source|—|
|390|Draft invoices|Source|Source|—|
|391|Sent invoice status|Source|Source|—|
|392|Paid invoice status|Source|Source|—|
|393|Partial payments|Source|Source|—|
|394|Outstanding balance|Source|Source|—|
|395|Automatic paid status after full receipt|Source|Source|—|
|396|Overpayment prevention|Source|Source|—|
|397|Payment reference validation|Source|Source|—|
|398|Duplicate payment prevention|Source|Source|—|
|399|Invoice editing|Partial|Partial|—|
|400|Invoice numbering sequence|Missing|Source|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|401|Multiple invoice line items|Missing|Source|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|402|Quantity and unit pricing|Missing|Source|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|403|Product and service selection|Missing|Missing|—|
|404|Tax calculation|Missing|Partial|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|405|Discounts|Missing|Source|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|406|Invoice templates|Missing|Missing|—|
|407|Invoice branding|Missing|Missing|—|
|408|Invoice PDF generation|Missing|Partial|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|409|Invoice printing|Missing|Source|[6700989](https://github.com/haberrystudio/HaberryERP/commit/6700989)|
|410|Invoice emailing|Missing|Missing|—|
|411|Recurring invoices|Missing|Missing|—|
|412|Scheduled invoices|Missing|Missing|—|
|413|Invoice reminders|Missing|Missing|—|
|414|Overdue invoice automation|Missing|Missing|—|
|415|Invoice revision history|Missing|Missing|—|
|416|Credit notes|Missing|Missing|—|
|417|Debit notes|Missing|Missing|—|
|418|Invoice cancellation|Missing|Missing|—|
|419|Payment terms|Missing|Missing|—|
|420|Payment links|Missing|Missing|—|
|421|Multi-currency billing|Missing|Missing|—|

## 14. Accounting and financial management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|422|Dedicated finance role|Source|Source|—|
|423|Income recording|Source|Source|—|
|424|Expense recording|Source|Source|—|
|425|Invoice receipt recording|Source|Source|—|
|426|Payment history|Source|Source|—|
|427|Monthly cash flow|Source|Source|—|
|428|Net cash flow calculation|Source|Source|—|
|429|Outstanding receivables|Source|Source|—|
|430|Salary expenditure|Source|Source|—|
|431|Salary payable|Source|Source|—|
|432|Deduction liabilities|Source|Source|—|
|433|Trial balance|Partial|Partial|—|
|434|Financial dashboard|Partial|Partial|—|
|435|Recurring expense records|Partial|Partial|—|
|436|Financial CSV summary|Partial|Partial|—|
|437|Chart of accounts|Missing|Missing|—|
|438|General ledger|Missing|Missing|—|
|439|Double-entry journal posting|Missing|Missing|—|
|440|Manual journal entries|Missing|Missing|—|
|441|Profit and loss statement|Missing|Missing|—|
|442|Balance sheet|Missing|Missing|—|
|443|Accounts payable management|Missing|Missing|—|
|444|Receivable ageing reports|Missing|Missing|—|
|445|Payable ageing reports|Missing|Missing|—|
|446|Cash book|Missing|Missing|—|
|447|Bank book|Missing|Missing|—|
|448|Petty cash|Missing|Missing|—|
|449|Multiple bank accounts|Missing|Missing|—|
|450|Bank reconciliation|Missing|Missing|—|
|451|Opening balances|Missing|Missing|—|
|452|Closing balances|Missing|Missing|—|
|453|Financial period locking|Missing|Missing|—|
|454|Expense categories|Missing|Missing|—|
|455|Expense approval workflow|Missing|Missing|—|
|456|Employee expense claims|Missing|Missing|—|
|457|Expense receipt uploads|Missing|Missing|—|
|458|Automatic recurring expenses|Missing|Missing|—|
|459|Refunds and reversals|Missing|Missing|—|
|460|Asset depreciation|Missing|Missing|—|
|461|Budget management|Missing|Missing|—|
|462|Tax engine|Missing|Missing|—|
|463|Withholding management|Missing|Missing|—|
|464|Multi-currency accounting|Missing|Missing|—|
|465|Exchange rates|Missing|Missing|—|
|466|Payment gateway integration|Missing|Missing|—|

## 15. India-specific financial requirements

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|467|Indian rupee support|Source|Source|—|
|468|Indian currency formatting|Source|Source|—|
|469|GSTIN management|Missing|Missing|—|
|470|GST invoice generation|Missing|Missing|—|
|471|CGST and SGST|Missing|Missing|—|
|472|IGST|Missing|Missing|—|
|473|HSN and SAC codes|Missing|Missing|—|
|474|GSTR-1 reporting|Missing|Missing|—|
|475|GSTR-3B reporting|Missing|Missing|—|
|476|TDS management|Missing|Missing|—|
|477|Professional tax|Missing|Missing|—|
|478|EPF management|Missing|Missing|—|
|479|ESI management|Missing|Missing|—|
|480|Form 16 generation|Missing|Missing|—|
|481|PAN management|Missing|Missing|—|
|482|Razorpay integration|Missing|Missing|—|
|483|UPI payment collection|Missing|Missing|—|
|484|UPI QR code invoices|Missing|Missing|—|

## 16. Inventory and product management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|485|Product creation|Source|Source|—|
|486|Product SKU|Source|Source|—|
|487|Product quantity|Source|Source|—|
|488|Product status|Source|Source|—|
|489|Vendor-linked products|Source|Source|—|
|490|Purchase order records|Source|Source|—|
|491|Purchase order status|Source|Source|—|
|492|Inventory management|Partial|Partial|—|
|493|Product categories|Missing|Partial|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|494|Product types|Missing|Missing|—|
|495|Product images|Missing|Missing|—|
|496|Product variants|Missing|Missing|—|
|497|Product options|Missing|Missing|—|
|498|Product pricing|Missing|Partial|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|499|Purchase price|Missing|Source|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|500|Selling price|Missing|Source|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|501|Barcode management|Missing|Partial|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|502|Stock-in and stock-out|Missing|Source|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|503|Stock adjustment|Missing|Source|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|504|Automatic stock updates|Missing|Partial|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|505|Stock movement history|Missing|Source|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|506|Low-stock alerts|Missing|Source|[5a81e9c](https://github.com/haberrystudio/HaberryERP/commit/5a81e9c)|
|507|Warehouse management|Missing|Missing|—|
|508|Warehouse transfers|Missing|Missing|—|
|509|Stock valuation|Missing|Missing|—|
|510|Stock closing|Missing|Missing|—|
|511|Physical stock verification|Missing|Missing|—|
|512|Unit management|Missing|Missing|—|
|513|Unit conversions|Missing|Missing|—|
|514|Order fulfilment|Missing|Missing|—|
|515|Landed cost calculation|Missing|Missing|—|

## 17. Equipment and asset management

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|516|Equipment creation|Source|Source|—|
|517|Equipment serial number|Source|Source|—|
|518|Equipment custodian|Source|Source|—|
|519|Available and assigned status|Source|Source|—|
|520|Equipment assignment|Partial|Partial|—|
|521|Equipment sharing|Missing|Missing|—|
|522|Equipment sharing policies|Missing|Missing|—|
|523|Equipment requests|Missing|Missing|—|
|524|Equipment approval|Missing|Missing|—|
|525|Equipment return workflow|Missing|Missing|—|
|526|Equipment allocation history|Missing|Missing|—|
|527|Equipment maintenance|Missing|Missing|—|
|528|Equipment warranty tracking|Missing|Missing|—|
|529|Equipment damage records|Missing|Missing|—|
|530|Asset valuation|Missing|Missing|—|

## 18. Scheduling and appointments

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|531|Appointment creation|Source|Source|—|
|532|Appointment date and time|Source|Source|—|
|533|Appointment location|Source|Source|—|
|534|Appointment status|Source|Source|—|
|535|Event types|Source|Source|—|
|536|Employee shifts|Source|Source|—|
|537|Interview scheduling|Source|Source|—|
|538|Calendar interface|Missing|Missing|—|
|539|Employee availability slots|Missing|Missing|—|
|540|Appointment booking links|Missing|Missing|—|
|541|Public scheduling page|Missing|Missing|—|
|542|Multiple appointment attendees|Missing|Missing|—|
|543|Appointment reminders|Missing|Missing|—|
|544|Recurring appointments|Missing|Missing|—|
|545|Conflict detection|Missing|Missing|—|
|546|Google Calendar integration|Missing|Missing|—|
|547|Meeting links|Missing|Missing|—|
|548|Time zone management|Missing|Missing|—|

## 19. Goals, KPIs and performance

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|549|Goal creation|Source|Source|—|
|550|Goal target|Source|Source|—|
|551|Goal progress field|Source|Source|—|
|552|Goal due date|Source|Source|—|
|553|Goal completion status|Source|Source|—|
|554|Strategic initiatives|Source|Source|—|
|555|Employee review records|Partial|Partial|—|
|556|KPI management|Missing|Missing|—|
|557|OKR management|Missing|Missing|—|
|558|Key results|Missing|Missing|—|
|559|Key result progress updates|Missing|Missing|—|
|560|Goal templates|Missing|Missing|—|
|561|KPI templates|Missing|Missing|—|
|562|Goal time frames|Missing|Missing|—|
|563|Department goals|Missing|Missing|—|
|564|Team goals|Missing|Missing|—|
|565|Employee-specific goals|Missing|Missing|—|
|566|Performance scoring|Missing|Missing|—|
|567|Appraisal workflows|Missing|Missing|—|
|568|Goal analytics|Missing|Missing|—|

## 20. Communication and notifications

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|569|Task comments|Source|Source|—|
|570|Business change history|Source|Source|—|
|571|Internal chat|Missing|Missing|—|
|572|Direct messages|Missing|Missing|—|
|573|Group conversations|Missing|Missing|—|
|574|Channels|Missing|Missing|—|
|575|Announcements|Missing|Missing|—|
|576|Mentions|Missing|Missing|—|
|577|Reactions|Missing|Missing|—|
|578|Polls|Missing|Missing|—|
|579|Notification centre|Missing|Missing|—|
|580|Real-time notifications|Missing|Missing|—|
|581|Email notifications|Missing|Missing|—|
|582|Browser push notifications|Missing|Missing|—|
|583|SMS notifications|Missing|Missing|—|
|584|Notification preferences|Missing|Missing|—|
|585|Read and unread status|Missing|Missing|—|
|586|Email templates|Missing|Missing|—|
|587|Email history|Missing|Missing|—|
|588|Custom SMTP|Missing|Missing|—|
|589|Email inbox|Missing|Missing|—|
|590|Automated reminders|Missing|Missing|—|

## 21. Documents and knowledge base

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|591|Document records|Source|Source|—|
|592|External document links|Source|Source|—|
|593|Document publication status|Source|Source|—|
|594|Policy records|Source|Source|—|
|595|Help articles|Source|Source|—|
|596|Tags register|Source|Source|—|
|597|Knowledge base|Partial|Partial|—|
|598|File uploads|Missing|Missing|—|
|599|Image uploads|Missing|Missing|—|
|600|Folder management|Missing|Missing|—|
|601|Document version history|Missing|Missing|—|
|602|Document permissions|Missing|Missing|—|
|603|Document comments|Missing|Missing|—|
|604|Document preview|Missing|Missing|—|
|605|Document sharing|Missing|Missing|—|
|606|Rich-text editor|Missing|Missing|—|
|607|Knowledge base categories|Missing|Missing|—|
|608|Employee document acknowledgement|Missing|Missing|—|
|609|Cloud storage integration|Missing|Missing|—|
|610|Global document search|Missing|Missing|—|

## 22. Reports and analytics

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|611|Record summary reports|Source|Source|—|
|612|Status-based reports|Source|Source|—|
|613|Monthly cash flow report|Source|Source|—|
|614|Expense totals|Source|Source|—|
|615|Income totals|Source|Source|—|
|616|Paid invoice totals|Source|Source|—|
|617|Outstanding invoice totals|Source|Source|—|
|618|Salary expenditure totals|Source|Source|—|
|619|CSV summary export|Source|Source|—|
|620|Trial balance report|Partial|Partial|—|
|621|Employee reports|Missing|Missing|—|
|622|Attendance reports|Missing|Missing|—|
|623|Leave reports|Missing|Missing|—|
|624|Detailed payroll reports|Missing|Partial|[ae34521](https://github.com/haberrystudio/HaberryERP/commit/ae34521)|
|625|Project reports|Missing|Missing|—|
|626|Task completion reports|Missing|Missing|—|
|627|Project budget reports|Missing|Missing|—|
|628|Client budget reports|Missing|Missing|—|
|629|Client profitability reports|Missing|Missing|—|
|630|Employee profitability reports|Missing|Missing|—|
|631|Detailed expense reports|Missing|Missing|—|
|632|Detailed payment reports|Missing|Missing|—|
|633|Sales reports|Missing|Missing|—|
|634|Lead conversion reports|Missing|Missing|—|
|635|Inventory reports|Missing|Missing|—|
|636|Custom report builder|Missing|Missing|—|
|637|Saved reports|Missing|Missing|—|
|638|Scheduled reports|Missing|Missing|—|
|639|PDF report export|Missing|Missing|—|
|640|Excel report export|Missing|Missing|—|

## 23. Integrations and automation

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|641|REST API|Source|Source|—|
|642|Written API documentation|Source|Source|—|
|643|Swagger and OpenAPI interface|Missing|Missing|—|
|644|GraphQL API|Missing|Missing|—|
|645|Public integration API keys|Missing|Missing|—|
|646|GitHub integration|Missing|Missing|—|
|647|GitHub issue synchronisation|Missing|Missing|—|
|648|Upwork integration|Missing|Missing|—|
|649|Google Workspace integration|Missing|Missing|—|
|650|Google Calendar|Missing|Missing|—|
|651|Google Drive|Missing|Missing|—|
|652|Gmail integration|Missing|Missing|—|
|653|Slack integration|Missing|Missing|—|
|654|WhatsApp integration|Missing|Missing|—|
|655|Zapier|Missing|Missing|—|
|656|Make.com|Missing|Missing|—|
|657|Activepieces|Missing|Missing|—|
|658|Incoming webhooks|Missing|Missing|—|
|659|Outgoing webhooks|Missing|Missing|—|
|660|Webhook retries|Missing|Missing|—|
|661|Workflow automation|Missing|Missing|—|
|662|Scheduled background jobs|Missing|Missing|—|
|663|Plugin architecture|Missing|Missing|—|
|664|Plugin marketplace|Missing|Missing|—|
|665|Integration settings|Missing|Missing|—|
|666|External data synchronisation|Missing|Missing|—|

## 24. Data management and system settings

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|667|PostgreSQL database|Source|Source|—|
|668|Database migrations|Source|Source|—|
|669|Persistent Docker database|Source|Source|—|
|670|Record pagination|Source|Source|—|
|671|Title search|Source|Source|—|
|672|Status filters|Source|Source|—|
|673|CSV summary export|Source|Source|—|
|674|Backup instructions|Source|Source|—|
|675|Global application search|Missing|Missing|—|
|676|CSV data import|Missing|Missing|—|
|677|Excel data import|Missing|Missing|—|
|678|Bulk record import|Missing|Missing|—|
|679|Bulk editing|Missing|Missing|—|
|680|Complete database export interface|Missing|Missing|—|
|681|Automatic backups|Missing|Missing|—|
|682|Restore management interface|Missing|Missing|—|
|683|Recycle bin|Missing|Missing|—|
|684|Deleted record recovery|Missing|Missing|—|
|685|Data retention policies|Missing|Missing|—|
|686|Custom fields|Missing|Missing|—|
|687|Custom record types|Missing|Missing|—|
|688|Offline synchronisation|Missing|Missing|—|
|689|Conflict resolution interface|Missing|Missing|—|
|690|Multi-language support|Missing|Missing|—|
|691|Multi-currency support|Missing|Missing|—|
|692|Feature flags|Missing|Missing|—|
|693|System-wide administration console|Missing|Missing|—|

## 25. Frontend and UI

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|694|Next.js App Router|Source|Source|—|
|695|frontend/src directory|Source|Source|—|
|696|Sidebar navigation|Source|Source|—|
|697|Grouped navigation|Source|Source|—|
|698|Role-based menus|Source|Source|—|
|699|Dashboard cards|Source|Source|—|
|700|Monthly financial chart|Source|Source|—|
|701|Forms|Source|Source|—|
|702|Search and filters|Source|Source|—|
|703|Responsive design|Partial|Partial|—|
|704|Gauzy-inspired styling|Partial|Partial|—|
|705|Exact Gauzy UI replication|Missing|Missing|—|
|706|Dark mode|Missing|Missing|—|
|707|Light and dark theme switcher|Missing|Missing|—|
|708|Corporate themes|Missing|Missing|—|
|709|Material themes|Missing|Missing|—|
|710|Custom branding|Missing|Missing|—|
|711|User avatar|Missing|Missing|—|
|712|Organisation switcher|Missing|Missing|—|
|713|Employee selector|Missing|Missing|—|
|714|Global date range selector|Missing|Missing|—|
|715|Global search|Missing|Missing|—|
|716|Breadcrumb navigation|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|717|Dedicated URL for every page|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|718|Advanced data tables|Missing|Partial|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|719|Configurable columns|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|720|Drag-and-drop interface|Missing|Source|[50737a1](https://github.com/haberrystudio/HaberryERP/commit/50737a1)|
|721|Loading skeletons|Missing|Missing|—|
|722|Toast notifications|Missing|Missing|—|
|723|Advanced modal interfaces|Missing|Missing|—|
|724|Accessibility verification|Missing|Missing|—|

## 26. Backend architecture and deployment

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|725|NestJS backend|Source|Source|—|
|726|Modular monolithic structure|Source|Source|—|
|727|Separate NestJS modules|Source|Source|—|
|728|Separate controllers|Source|Source|—|
|729|Dedicated payroll service|Source|Source|—|
|730|Prisma ORM|Source|Source|—|
|731|PostgreSQL|Source|Source|—|
|732|Input validation|Source|Source|—|
|733|Database transactions|Source|Source|—|
|734|Database constraints|Source|Source|—|
|735|Database indexes|Source|Source|—|
|736|Optimistic concurrency checks|Source|Source|—|
|737|API health endpoint|Source|Source|—|
|738|Dockerfile|Source|Source|—|
|739|Docker Compose|Source|Source|—|
|740|Automatic database migrations|Source|Source|—|
|741|Docker health checks|Source|Source|—|
|742|Persistent storage|Source|Source|—|
|743|GitHub Actions configuration|Source|Source|—|
|744|Integration test code|Source|Source|—|
|745|Docker smoke test code|Source|Source|—|
|746|Architecture documentation|Source|Source|—|
|747|Feature documentation|Source|Source|—|
|748|Complete service-layer separation|Partial|Partial|—|
|749|Repository pattern|Missing|Missing|—|
|750|Centralised authentication guards|Missing|Source|[e9e43af](https://github.com/haberrystudio/HaberryERP/commit/e9e43af)|
|751|Centralised permission guards|Missing|Missing|—|
|752|Redis caching|Missing|Missing|—|
|753|Background queue processing|Missing|Missing|—|
|754|WebSockets|Missing|Missing|—|
|755|Rate limiting|Missing|Partial|[e9e43af](https://github.com/haberrystudio/HaberryERP/commit/e9e43af)|
|756|Structured application logging|Missing|Missing|—|
|757|Error monitoring|Missing|Missing|—|
|758|Automated security scanning|Missing|Missing|—|
|759|Load testing|Missing|Missing|—|
|760|Automated production deployment|Missing|Missing|—|
|761|Verified successful build|Unverified|Unverified|—|
|762|Verified Docker execution|Unverified|Unverified|—|
|763|Production readiness|Unverified|Unverified|—|

## 27. Intentionally excluded features

|ID|Comparison row|Original|Current source review|Change|
|---|---|---|---|---|
|764|Desktop application|Excluded|Excluded|—|
|765|Desktop timer|Excluded|Excluded|—|
|766|Automatic employee time tracking|Excluded|Excluded|—|
|767|Screenshot monitoring|Excluded|Excluded|—|
|768|Screen recording|Excluded|Excluded|—|
|769|Application usage monitoring|Excluded|Excluded|—|
|770|Website usage monitoring|Excluded|Excluded|—|
|771|Keyboard activity tracking|Excluded|Excluded|—|
|772|Mouse activity tracking|Excluded|Excluded|—|
|773|Idle-time detection|Excluded|Excluded|—|
|774|Webcam monitoring|Excluded|Excluded|—|
|775|Employee activity surveillance|Excluded|Excluded|—|
|776|Hubstaff tracking integration|Excluded|Excluded|—|
|777|ActivityWatch integration|Excluded|Excluded|—|
|778|AI assistants|Excluded|Excluded|—|
|779|AI agents|Excluded|Excluded|—|
|780|AI chat|Excluded|Excluded|—|
|781|AI-powered recommendations|Excluded|Excluded|—|
|782|AI-based candidate matching|Excluded|Excluded|—|
