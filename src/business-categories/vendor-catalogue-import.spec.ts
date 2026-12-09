import { Prisma } from '@prisma/client';
import { addVendorCatalogue, previewVendorCatalogueImport } from './vendor-catalogue-import';
import type { ExistingCategory } from './vendor-catalogue-mapping';
import { vendorCatalogueKeywordIds } from './vendor-catalogue-keywords';

const venue: ExistingCategory = { id: 'old-venue-id', name: 'Venues & Locations', slug: 'venues-locations', parentId: null, status: 'ACTIVE' };
const legacy: ExistingCategory = { id: 'legacy-catering-id', name: 'Catering & Cakes', slug: 'catering-cakes', parentId: null, status: 'ACTIVE' };

function mockDatabase() {
  const categories = [{ ...venue }, { ...legacy }];
  const findMany = jest.fn(async (query: { where?: { slug: { in: string[] } } }) =>
    categories.filter((row) => !query.where || query.where.slug.in.includes(row.slug)).map((row) => ({ ...row })),
  );
  const createMany = jest.fn(async ({ data }: { data: Omit<ExistingCategory, 'id'>[] }) => {
    for (const row of data) categories.push({ ...row, id: `new-${row.slug}`, parentId: row.parentId ?? null });
    return { count: data.length };
  });
  return { categories, createMany, tx: { businessCategory: { findMany, createMany } } as unknown as Pick<Prisma.TransactionClient, 'businessCategory'> };
}

it('imports only the two agreed levels and keeps existing category IDs, slugs and status', async () => {
  const { categories, tx, createMany } = mockDatabase();
  const plan = previewVendorCatalogueImport(categories);
  expect([plan.create, plan.reuse, plan.blocked]).toEqual([165, 1, 0]);
  expect(await addVendorCatalogue(tx)).toEqual({ created: 165, reused: 1 });
  expect(categories.slice(0, 2)).toEqual([venue, legacy]);
  expect(categories).toHaveLength(167);
  const halls = categories.find((row) => row.name === 'Banquet & Reception Halls')!;
  expect(halls.parentId).toBe(venue.id);
  expect(vendorCatalogueKeywordIds(categories, 'Banqet Hall')).toEqual([halls.id]);
  const banking = categories.find((row) => row.name === 'Banking & Financial Services')!;
  const lifestyle = categories.find((row) => row.name === 'Other Wedding & Lifestyle Services')!;
  const lifestyleGroups = categories.filter((row) => row.parentId === lifestyle.id);
  expect(lifestyleGroups).toHaveLength(10);
  expect(lifestyleGroups.map((row) => row.name)).toContain('Other Wedding & Lifestyle Services (General)');
  expect(banking.parentId).toBe(lifestyle.id);
  expect(vendorCatalogueKeywordIds(categories, 'Personal Loans')).toEqual([banking.id]);
  expect(categories.some((row) => row.name === 'Wedding Halls')).toBe(false);
  expect(await addVendorCatalogue(tx)).toEqual({ created: 0, reused: 166 });
  expect(createMany).toHaveBeenCalledTimes(2);
});

it('applies distinct labels only where the database requires unique group names', () => {
  const plan = previewVendorCatalogueImport([]);
  expect(plan.rows.filter((row) => row.target.name.startsWith('Facial & Skin Care')).map((row) => row.target.name)).toEqual([
    'Facial & Skin Care (Bridal)', 'Facial & Skin Care (Groom)',
  ]);
  expect(plan.rows.filter((row) => row.target.name.startsWith('Body Care, Spa & Wellness'))).toHaveLength(2);
});

it('aborts before writing if a conflicting category already exists; it never reparents or reactivates rows', async () => {
  const { categories, tx, createMany } = mockDatabase();
  categories.push({ id: 'in-use', name: 'Hotels & Resorts', slug: 'old-hotels', parentId: null, status: 'INACTIVE' });
  expect(previewVendorCatalogueImport(categories).blocked).toBe(1);
  await expect(addVendorCatalogue(tx)).rejects.toThrow('blocked');
  expect(createMany).not.toHaveBeenCalled();
  expect(categories[2]).toMatchObject({ id: 'in-use', status: 'INACTIVE', parentId: null });
});
