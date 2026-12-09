import { Prisma, PrismaClient } from '@prisma/client';
import { addVendorCatalogue, catalogueImportSelect, previewVendorCatalogueImport } from '../src/business-categories/vendor-catalogue-import';

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const expectedTarget = args.find((arg) => arg.startsWith('--expect-target='))?.slice('--expect-target='.length);
  if (args.some((arg) => arg !== '--apply' && !arg.startsWith('--expect-target=')) || (!apply && args.length))
    throw new Error('Use no arguments for a read-only preview, or --apply --expect-target=host/database.');

  await import('dotenv/config');
  if (apply) {
    if (process.env.VENDOR_CATALOGUE_IMPORT_CONFIRM !== 'verified-target-and-backup')
      throw new Error('Import was not confirmed. Verify and back up the target before applying.');
    const url = new URL(process.env.DATABASE_URL ?? '');
    if (!expectedTarget || `${url.host}${url.pathname}` !== expectedTarget)
      throw new Error('Import target does not match; nothing was written.');
  }

  const prisma = new PrismaClient();
  try {
    if (apply) {
      const result = await prisma.$transaction(addVendorCatalogue, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 30_000 });
      console.log({ ...result, existingCategoriesAndVendorsChanged: 0 });
      return;
    }
    const result = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SET TRANSACTION READ ONLY`;
      return previewVendorCatalogueImport(await tx.businessCategory.findMany({ select: catalogueImportSelect }));
    });
    console.log({ create: result.create, reuse: result.reuse, blocked: result.blocked, writes: 0 });
    for (const row of result.rows.filter((row) => row.action === 'blocked')) console.log(`${row.target.slug}: ${row.reason}`);
    if (result.blocked) process.exitCode = 2;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  console.error('Category import did not complete. Check the target, confirmation, or read-only preview. No partial batch was applied.');
  process.exitCode = 1;
});
