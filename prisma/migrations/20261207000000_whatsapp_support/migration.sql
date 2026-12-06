CREATE TABLE "wa_support_session" (
  "sender_key" TEXT PRIMARY KEY,
  "step" TEXT NOT NULL,
  "language" TEXT,
  "last_message_at" BIGINT NOT NULL,
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "wa_support_outbox" (
  "message_key" TEXT PRIMARY KEY,
  "recipient" TEXT,
  "reply" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "claimed_at" TIMESTAMPTZ
);

CREATE INDEX "wa_support_outbox_pending" ON "wa_support_outbox" ("created_at")
WHERE "recipient" IS NOT NULL AND "claimed_at" IS NULL;

CREATE TABLE "wa_support_budget" (
  "period_key" TEXT PRIMARY KEY,
  "attempts" INTEGER NOT NULL
);
