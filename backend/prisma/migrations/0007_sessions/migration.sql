ALTER TABLE "Session" ADD COLUMN id text, ADD COLUMN created timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
UPDATE "Session" SET id=gen_random_uuid()::text;
ALTER TABLE "Session" ALTER COLUMN id SET NOT NULL;
CREATE UNIQUE INDEX "Session_id_key" ON "Session"(id);
CREATE TABLE "LoginRecord" (id text PRIMARY KEY, "memberId" text NOT NULL REFERENCES "Member"(id) ON DELETE CASCADE,created timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "LoginRecord_memberId_created_idx" ON "LoginRecord"("memberId",created);
