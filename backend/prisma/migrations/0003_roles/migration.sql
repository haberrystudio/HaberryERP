ALTER TABLE "Member" DROP CONSTRAINT "Member_role_check";
ALTER TABLE "Member" ADD CONSTRAINT "Member_role_check" CHECK (role IN ('owner','staff','hr','finance','sales'));
DROP INDEX IF EXISTS one_timer;
