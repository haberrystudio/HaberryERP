CREATE TABLE "Payslip" (
 id text PRIMARY KEY, "workspaceId" text NOT NULL, "memberId" text NOT NULL,
 "preparedBy" text NOT NULL, email text NOT NULL, month text NOT NULL,
 base integer NOT NULL, allowances integer NOT NULL, bonus integer NOT NULL, deductions integer NOT NULL,
 net integer NOT NULL CHECK(net>0 AND net=base::bigint+allowances+bonus-deductions),
 status text NOT NULL CHECK(status IN ('Draft','Approved','Paid','Cancelled')),
 reference text, "paidAt" timestamp(3),
 FOREIGN KEY ("workspaceId","memberId") REFERENCES "Member"("workspaceId",id),
 UNIQUE ("workspaceId",reference)
);
CREATE UNIQUE INDEX active_pay ON "Payslip"("workspaceId","memberId",month) WHERE status<>'Cancelled';
CREATE INDEX "Payslip_workspaceId_month_idx" ON "Payslip"("workspaceId",month);
CREATE TABLE "Receipt" (
 id text PRIMARY KEY, "workspaceId" text NOT NULL, "invoiceId" text NOT NULL,
 reference text NOT NULL, amount integer NOT NULL CHECK(amount>0), created timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY ("workspaceId","invoiceId") REFERENCES "Entry"("workspaceId",id),
 UNIQUE ("workspaceId",reference)
);
CREATE INDEX "Receipt_workspaceId_invoiceId_idx" ON "Receipt"("workspaceId","invoiceId");
ALTER TABLE "Entry" ADD COLUMN received integer NOT NULL DEFAULT 0 CHECK(received>=0 AND received<=amount);
UPDATE "Entry" SET received=amount WHERE kind='invoice' AND status='Paid';
ALTER TABLE "Entry" ADD COLUMN "convertedId" text;
