CREATE TABLE "MemoryAlbum" (
  id uuid PRIMARY KEY REFERENCES "DesignProject"(id),
  storage text NOT NULL CHECK(storage IN ('drive','r2')),
  token text UNIQUE NOT NULL,
  active boolean NOT NULL DEFAULT false,
  setup text UNIQUE,
  expires timestamptz,
  folder text,
  credential text,
  bytes integer NOT NULL DEFAULT 0,
  files integer NOT NULL DEFAULT 0
);

CREATE FUNCTION protect_memory_destination() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.draft #>> '{doc,kind}' = 'Nakathata Memories'
    AND (NEW.draft #>> '{doc,kind}' IS DISTINCT FROM OLD.draft #>> '{doc,kind}'
      OR NEW.draft #>> '{doc,memoryStorage}' IS DISTINCT FROM OLD.draft #>> '{doc,memoryStorage}')
    AND EXISTS (SELECT 1 FROM "MemoryAlbum" WHERE id=OLD.id)
  THEN RAISE EXCEPTION 'Album destination is locked'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_memory_destination BEFORE UPDATE ON "DesignProject"
FOR EACH ROW EXECUTE FUNCTION protect_memory_destination();
