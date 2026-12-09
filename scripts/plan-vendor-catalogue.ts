import { PrismaClient } from '@prisma/client';
import { taxonomyRows } from '../src/business-categories/category-taxonomy';
import { CategoryUsage, planVendorCatalogueMapping } from '../src/business-categories/vendor-catalogue-mapping';

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => !['--database', '--json'].includes(arg))) {
    throw new Error('Supported options: --database (read only), --json. This command cannot apply changes.');
  }
  const useDatabase = args.includes('--database');
  const local = taxonomyRows().map(({ parentSlug, ...row }) => ({ ...row, id: row.slug, parentId: parentSlug, status: 'ACTIVE' }));
  let plan = planVendorCatalogueMapping(local);
  if (useDatabase) {
    await import('dotenv/config');
    const prisma = new PrismaClient();
    try {
      plan = await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SET TRANSACTION READ ONLY`;
        const categories = await tx.businessCategory.findMany({ select: { id: true, slug: true, name: true, parentId: true, status: true } });
        const usage = await tx.$queryRaw<CategoryUsage[]>`
          WITH selections AS (
            SELECT b.id AS business_id, b."categoryId"::text AS category_id, true AS is_primary
            FROM "Business" b WHERE b."categoryId" IS NOT NULL
            UNION ALL
            SELECT b.id, v.category_id, false
            FROM "Business" b
            CROSS JOIN LATERAL jsonb_array_elements_text(CASE
              WHEN jsonb_typeof(b."profileSettings"->'categoryIds') = 'array' THEN b."profileSettings"->'categoryIds'
              ELSE '[]'::jsonb END) AS v(category_id)
            WHERE v.category_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
              AND (b."categoryId" IS NULL OR lower(v.category_id) <> b."categoryId"::text)
          )
          SELECT lower(category_id) AS id,
                 COUNT(DISTINCT business_id) FILTER (WHERE is_primary)::int AS "primary",
                 COUNT(DISTINCT business_id) FILTER (WHERE NOT is_primary)::int AS additional
          FROM selections GROUP BY lower(category_id)`;
        return planVendorCatalogueMapping(categories, usage);
      }, { timeout: 30_000 });
    } finally {
      await prisma.$disconnect();
    }
  }
  const source = useDatabase ? 'configured database (read-only)' : 'checked-in legacy catalogue (no database used)';
  if (args.includes('--json')) {
    console.log(JSON.stringify({ source, ...plan }, null, 2));
    return;
  }
  console.log({
    source, ...plan.summary,
    duplicateDraftNames: plan.duplicateDraftNames.length,
    duplicateDraftSlugs: plan.duplicateDraftSlugs.length,
    existingNameCollisions: plan.existingNameCollisions.length,
    danglingReferences: plan.danglingReferences.length,
  });
  if (useDatabase) console.log('Vendor counts include both primary and additional selections. No records were changed.');
}

main().catch(() => {
  console.error('Category mapping report failed. Check the arguments or database connection. No changes were made.');
  process.exitCode = 1;
});
