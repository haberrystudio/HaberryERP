ALTER TABLE "Workspace" ADD COLUMN profile jsonb NOT NULL DEFAULT '{}';
ALTER TABLE "Member" ADD COLUMN enabled boolean NOT NULL DEFAULT true;
