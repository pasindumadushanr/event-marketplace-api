CREATE TABLE "DesignProject" (
  "id" UUID NOT NULL PRIMARY KEY,
  "draft" JSONB NOT NULL,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "createdBy" UUID NOT NULL,
  "updatedBy" UUID NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "DesignStudioMember" ("userId" UUID PRIMARY KEY);
INSERT INTO "DesignStudioMember" ("userId")
SELECT u.id FROM "User" u JOIN "Role" r ON r.id=u."roleId"
JOIN "InvitationStudioMember" m ON m."userId"=u.id
WHERE r.name='ADMIN' AND u.status='ACTIVE'
AND (SELECT COUNT(*) FROM "User" a JOIN "Role" b ON b.id=a."roleId" WHERE b.name='ADMIN' AND a.status='ACTIVE')=1;
