CREATE TABLE "StudioGrant" (
  "userId" uuid PRIMARY KEY REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "design" boolean NOT NULL,
  "invitation" boolean NOT NULL,
  "version" uuid NOT NULL,
  "updatedAt" timestamp(3) NOT NULL,
  CHECK ("design" OR "invitation")
);
