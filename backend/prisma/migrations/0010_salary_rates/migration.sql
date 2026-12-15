CREATE TABLE "SalaryRate"(
 id text PRIMARY KEY,"workspaceId" text NOT NULL,"memberId" text NOT NULL,effective text NOT NULL,
 base integer NOT NULL CHECK(base>0),allowances integer NOT NULL CHECK(allowances>=0),
 deductions integer NOT NULL CHECK(deductions>=0 AND deductions<base+allowances),
 FOREIGN KEY("workspaceId","memberId") REFERENCES "Member"("workspaceId",id),
 UNIQUE("workspaceId","memberId",effective)
);
