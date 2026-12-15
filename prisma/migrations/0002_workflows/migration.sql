ALTER TABLE "Entry"
 ADD COLUMN attributes jsonb NOT NULL DEFAULT '{}',
 ADD COLUMN seconds integer NOT NULL DEFAULT 0 CHECK(seconds>=0),
 ADD COLUMN revision integer NOT NULL DEFAULT 0;
UPDATE "Entry" SET seconds=GREATEST(0,FLOOR(EXTRACT(EPOCH FROM updated-created)))::integer
WHERE kind='time' AND status='Stopped';
CREATE INDEX entry_parent ON "Entry"("workspaceId","parentId");
CREATE INDEX entry_summary ON "Entry"("workspaceId",kind,status);
