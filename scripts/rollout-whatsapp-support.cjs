// Apply only the three additive WhatsApp tables. This intentionally never runs
// Prisma's historical migrations or modifies _prisma_migrations.
require('dotenv').config({ quiet: true });
const { Client } = require('pg');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const tables = {
  wa_support_session: 'language:text,last_message_at:bigint,sender_key:text,step:text,updated_at:timestamp with time zone',
  wa_support_outbox: 'claimed_at:timestamp with time zone,created_at:timestamp with time zone,message_key:text,recipient:text,reply:text',
  wa_support_budget: 'attempts:integer,period_key:text',
};
const tableNames = Object.keys(tables);

async function inspect(db) {
  const { rows } = await db.query(`
    SELECT table_name, string_agg(column_name || ':' || data_type, ',' ORDER BY column_name) AS shape
    FROM information_schema.columns WHERE table_schema = 'public' AND table_name = ANY($1::text[])
    GROUP BY table_name`, [tableNames]);
  if (!rows.length) return 'pending';
  if (rows.length !== tableNames.length || rows.some(row => tables[row.table_name] !== row.shape)) {
    throw new Error('Existing WhatsApp table layout differs; no changes made.');
  }
  const indexes = await db.query(`SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND indexname = ANY($1::text[])`, [[
    'wa_support_session_pkey', 'wa_support_outbox_pkey', 'wa_support_budget_pkey', 'wa_support_outbox_pending',
  ]]);
  if (indexes.rowCount !== 4) throw new Error('One or more WhatsApp indexes are missing; no changes made.');
  return 'ready';
}

async function run() {
  const apply = process.argv.slice(2).includes('--apply-whatsapp-support');
  const url = new URL(process.env.DATABASE_URL || 'postgresql://invalid/');
  if (url.hostname !== 'ep-hidden-pine-ax7lrfvq.c-4.us-east-2.aws.neon.tech') throw new Error('Unexpected database host; no changes made.');
  const response = await fetch('https://event-marketplace-api.onrender.com/discovery/sitemap', {
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new Error('Cannot verify the public API; no changes made.');
  const sitemap = await response.json();
  const fingerprint = (rows) => rows.map(row => `${row.slug}|${new Date(row.updatedAt).toISOString()}`).sort().join('\n');
  if (!Array.isArray(sitemap) || !sitemap.length || sitemap.some(row => typeof row.slug !== 'string' || !Number.isFinite(Date.parse(row.updatedAt)))) {
    throw new Error('Public API identity is not confirmed; no changes made.');
  }
  const db = new Client({ connectionString: url.href, connectionTimeoutMillis: 10000 });
  await db.connect();
  try {
    await db.query(apply ? 'BEGIN' : 'BEGIN READ ONLY');
    await db.query("SET LOCAL lock_timeout = '5s'; SET LOCAL statement_timeout = '10s'; SET LOCAL search_path = public");
    const identity = await db.query(`
      SELECT COALESCE(NULLIF("profileSettings"->'seo'->>'slug', ''), id::text) AS slug,
        to_char("updatedAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "updatedAt"
      FROM "Business" WHERE status='ACTIVE' AND "vendorStatus"='APPROVED'`);
    if (fingerprint(identity.rows) !== fingerprint(sitemap)) throw new Error('Production database does not match the public API; no changes made.');
    if (apply) await db.query('SELECT pg_advisory_xact_lock(20261207)');
    let status = await inspect(db);
    if (apply && status === 'pending') {
      const sql = readFileSync(join(__dirname, '../prisma/migrations/20261207000000_whatsapp_support/migration.sql'), 'utf8');
      await db.query(sql);
      status = await inspect(db);
      if (status !== 'ready') throw new Error('Schema validation failed; rolling back.');
    }
    await db.query('COMMIT');
    console.log(`WhatsApp tables: ${status}. ${apply ? 'No old migrations were run.' : 'Read-only check.'}`);
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    await db.end();
  }
}

run().catch(error => {
  // Never print connection strings or connection options.
  const message = String(error.message || 'Operation failed').replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted]');
  console.error(message);
  process.exitCode = 1;
});
