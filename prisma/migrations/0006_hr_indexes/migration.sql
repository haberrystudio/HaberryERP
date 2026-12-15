CREATE UNIQUE INDEX one_profile_per_account ON "Entry" ("workspaceId",(attributes->>'account')) WHERE kind='employee' AND attributes ? 'account';
CREATE INDEX task_assignee ON "Entry" ("workspaceId",(attributes->'assignee')) WHERE kind='task';
CREATE INDEX personal_requests ON "Entry" ("workspaceId","authorId",kind,status);
