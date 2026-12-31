ALTER TABLE "MemoryAlbum"
  ADD COLUMN settings jsonb NOT NULL DEFAULT '{}',
  ADD COLUMN manager text UNIQUE,
  ADD COLUMN screen text UNIQUE,
  ADD COLUMN pin text,
  ADD COLUMN revision integer NOT NULL DEFAULT 0;

CREATE TABLE "MemoryItem" (
  id uuid PRIMARY KEY,
  album uuid NOT NULL REFERENCES "MemoryAlbum"(id),
  locator text,
  mime text NOT NULL,
  bytes integer NOT NULL,
  author text NOT NULL DEFAULT '',
  wish text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','shared','approved','hidden','removed')),
  favorite boolean NOT NULL DEFAULT false,
  created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "MemoryItem_album_created_idx" ON "MemoryItem"(album,created);
