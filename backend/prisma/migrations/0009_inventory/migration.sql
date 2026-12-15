CREATE TABLE "StockMove"(
 id text PRIMARY KEY, "workspaceId" text NOT NULL, "productId" text NOT NULL, actor text NOT NULL,
 delta integer NOT NULL CHECK(delta<>0), balance integer NOT NULL CHECK(balance>=0),
 reason text NOT NULL, reference text NOT NULL, created timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY ("workspaceId","productId") REFERENCES "Entry"("workspaceId",id),
 FOREIGN KEY ("workspaceId",actor) REFERENCES "Member"("workspaceId",id),
 UNIQUE ("workspaceId",reference)
);
CREATE INDEX "StockMove_workspaceId_productId_created_idx" ON "StockMove"("workspaceId","productId",created);
INSERT INTO "StockMove"(id,"workspaceId","productId",actor,delta,balance,reason,reference,created)
 SELECT gen_random_uuid()::text,"workspaceId",id,"authorId",(attributes->>'quantity')::int,(attributes->>'quantity')::int,
 'Opening stock','initial-'||id,created FROM "Entry" WHERE kind='product' AND (attributes->>'quantity')::int>0;
