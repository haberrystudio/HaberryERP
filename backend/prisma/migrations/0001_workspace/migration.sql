CREATE TABLE "Workspace" (id text PRIMARY KEY, name text NOT NULL);
CREATE TABLE "Member" (
 id text PRIMARY KEY, email text UNIQUE NOT NULL, password text NOT NULL,
 role text NOT NULL CHECK(role IN ('owner','staff')),
 "workspaceId" text NOT NULL REFERENCES "Workspace"(id), UNIQUE("workspaceId",id)
);
CREATE TABLE "Session" (
 digest text PRIMARY KEY, "memberId" text NOT NULL REFERENCES "Member"(id), expires timestamp(3) NOT NULL
);
CREATE TABLE "Entry" (
 id text PRIMARY KEY, "workspaceId" text NOT NULL REFERENCES "Workspace"(id),
 "authorId" text NOT NULL, kind text NOT NULL, title text NOT NULL,
 details text NOT NULL, status text NOT NULL, "parentId" text, amount integer NOT NULL CHECK(amount>=0),
 created timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, updated timestamp(3) NOT NULL,
 UNIQUE("workspaceId",id),
 FOREIGN KEY("workspaceId","authorId") REFERENCES "Member"("workspaceId",id),
 FOREIGN KEY("workspaceId","parentId") REFERENCES "Entry"("workspaceId",id)
);
CREATE INDEX "Entry_workspaceId_kind_created_idx" ON "Entry"("workspaceId",kind,created);
CREATE UNIQUE INDEX one_timer ON "Entry"("authorId") WHERE kind='time' AND status='Running';
CREATE TABLE "Event" (
 id text PRIMARY KEY, "workspaceId" text NOT NULL, actor text NOT NULL, entry text NOT NULL,
 action text NOT NULL, created timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Event_workspaceId_created_idx" ON "Event"("workspaceId",created);
