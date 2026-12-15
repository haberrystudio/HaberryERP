ALTER TABLE "Entry" ADD COLUMN "documentNumber" text,
 ADD COLUMN lines jsonb NOT NULL DEFAULT '[]', ADD COLUMN customer jsonb NOT NULL DEFAULT '{}';
CREATE TABLE "DocumentCounter" (
  workspace text NOT NULL REFERENCES "Workspace"(id), kind text NOT NULL,
  counter bigint NOT NULL, PRIMARY KEY(workspace,kind)
);
CREATE UNIQUE INDEX billing_number ON "Entry"("workspaceId","documentNumber");
CREATE FUNCTION assign_document() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE serial_number bigint;
BEGIN
 IF NEW.kind IN ('invoice','estimate','proposal') THEN
   INSERT INTO "DocumentCounter" AS d (workspace,kind,counter) VALUES (NEW."workspaceId",NEW.kind,1)
   ON CONFLICT (workspace,kind) DO UPDATE SET counter=d.counter+1 RETURNING counter INTO serial_number;
   NEW."documentNumber" := upper(left(NEW.kind,3)) || '-' || serial_number::text;
   SELECT jsonb_build_object('name',title,'email',attributes->>'email','address',coalesce(attributes->>'billingAddress',attributes->>'address'))
   INTO NEW.customer FROM "Entry" WHERE id=NEW."parentId" AND "workspaceId"=NEW."workspaceId" AND kind='client';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER assign_number BEFORE INSERT ON "Entry" FOR EACH ROW EXECUTE FUNCTION assign_document();
