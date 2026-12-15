# HTTP API v1 development contract

Base path /api. Send application/json for all writes, including an empty JSON object for logout. Read requests use GET. A browser receives an HttpOnly cookie named erp. It expires after eight hours, uses SameSite Strict and requires HTTPS in production. No bearer tokens. No client-supplied workspace selector.

## Identity

|Method and path|Body|Success|
|---|---|---|
|GET /health|None, public|200 {"ok":true} after a database query|
|POST /auth/register|email, password, workspace|201 creates workspace and owner, sets cookie|
|POST /auth/login|email, password|201 sets cookie|
|POST /auth/logout|{}|201 clears cookie, idempotent|
|GET /me|None|200 id, email, role, workspace {id,name}, flows, parents|
|GET /members|Owner only|200 array of {id,email,role}|
|POST /members|Owner supplies email and password|201 {id,email,role} for a staff account|
|GET /activity|Owner only|200 latest 100 events in descending order|

Auth writes return {"ok":true}. Email must be valid and at most 254 characters. Password length is 12–128 characters. Workspace and record titles are trimmed and must contain 1–160 characters. Credentials must never be written to application logs. Staff provisioning currently sets a password directly. Replace it with expiring invitations before real onboarding.

## Records

|Method and path|Input|Success|
|---|---|---|
|GET /entries/:kind?page=1|Integer 1–100000|200 {items,total,page}, newest first, 50 per page|
|POST /entries/:kind|title, optional details, parentId and amount|201 complete new entry|
|PATCH /entries/:kind/:id|Only status|200 complete updated entry|

Entry shape includes id, workspaceId, authorId, kind, title, details, status, parentId (nullable), amount, created and updated. Dates are ISO timestamps. Event fields are id, workspaceId, actor, entry, action and created. Unknown request body keys are rejected for credentials, record creation and status changes. Omit unused parentId rather than passing null. Notes allow up to 2000 characters.

## Status and access matrix

Owners can read and create every kind. Only a timer's author can stop it. Staff rights appear below. First state is the default. Unless restricted in the final column, changes between different listed states are allowed.

|Kind|States|Parent|Staff|Restrictions|
|---|---|---|---|---|
|lead|New, Qualified, Won, Lost|None|None|Manual|
|client|Active, Archived|None|None|Manual|
|project|Planned, Active, Completed|Optional client|Read|Manual|
|task|To do, In progress, Done|Optional project|Read, create, change all|Manual|
|time|Running, Stopped|Optional task|Own only|One running, stop once|
|leave|Requested, Approved, Rejected|None|Create and read own|Owner decides once|
|candidate|Applied, Interview, Hired, Rejected|None|None|Manual|
|invoice|Draft, Sent, Paid|Required client|None|Exactly one step forward|
|expense|Recorded|Optional project|None|No changes|
|asset|Available, Assigned|None|None|Manual|
|goal|Open, Achieved|None|Read|Manual|

Invoices and expenses require a positive integer amount in INR paise, maximum 2147483647. All other kinds accept zero or omission. Sent does not send an email. Paid does not charge a card or verify settlement.

## Example session

Send these requests in order using the same cookie jar. Replace the example password and the client UUID with actual values.

```http
POST /api/auth/register
Content-Type: application/json

{"workspace":"Studio","email":"owner@example.org","password":"replace-this-example"}

POST /api/entries/client
Content-Type: application/json

{"title":"Cedar","details":"Website launch"}

POST /api/entries/invoice
Content-Type: application/json

{"title":"Design deposit","parentId":"78424fc1-a888-4e73-940c-13c90afffc91","amount":250000}

PATCH /api/entries/invoice/{invoiceId}
Content-Type: application/json

{"status":"Sent"}
```

The example invoice is ₹2,500.00. To record payment send the same PATCH with status Paid. For a timer create a time entry and PATCH its returned ID with status Stopped.

## Failure handling

- 400 invalid field, wrong parent, invalid amount or disallowed transition. Correct the payload.
- 401 invalid login or expired session. Authenticate again.
- 403 role or authorship restriction. Do not retry as the same user.
- 404 unknown kind or record outside the caller's scope.
- 409 duplicate email, existing running timer or competing update. Refresh before retrying.
- 415 missing JSON media type on a write. This response can be plain text.
- 500 unexpected service error. Inspect server logs before resubmitting a write.

Nest errors usually include statusCode and message, which can be a string or array. No delete, general editing, file upload, bulk export, password reset or public integration endpoints exist yet.
