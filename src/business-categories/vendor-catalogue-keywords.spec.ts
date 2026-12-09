import { PrismaService } from '../prisma/prisma.service';
import { DiscoveryService } from '../discovery/discovery.service';
import { vendorCatalogueDraft } from './vendor-catalogue-draft';
import { vendorCatalogueKeywordIds } from './vendor-catalogue-keywords';
import { categoryMembershipWhere } from './business-category-selection';

const nodes = [
  { id: 'venues', name: 'Venues & Locations', slug: 'venues-locations', parentId: null, status: 'ACTIVE' },
  { id: 'banquet', name: 'Banquet & Reception Halls', slug: 'banquet-reception-halls', parentId: 'venues', status: 'ACTIVE' },
  { id: 'wedding-hall', name: 'Wedding Halls', slug: 'wedding-halls', parentId: 'banquet', status: 'ACTIVE' },
  { id: 'retired-hall', name: 'Retired Halls', slug: 'retired-halls', parentId: 'banquet', status: 'INACTIVE' },
  { id: 'hotels', name: 'Hotels & Resorts', slug: 'hotels-resorts', parentId: 'venues', status: 'ACTIVE' },
  { id: 'other', name: 'Other', slug: 'other', parentId: null, status: 'ACTIVE' },
  { id: 'unrelated-hall', name: 'Banquet & Reception Halls', slug: 'other-halls', parentId: 'other', status: 'ACTIVE' },
];

it('keeps all 17 confirmed categories and 149 subcategories', () => {
  const groups = vendorCatalogueDraft.flatMap((category) => category.groups);
  expect(vendorCatalogueDraft.map((category) => category.id)).toEqual(Array.from({ length: 17 }, (_, index) => `MC${String(index + 1).padStart(3, '0')}`));
  expect(groups).toHaveLength(149);
  expect(groups.flatMap((group) => group.services)).toHaveLength(1947);
  expect(groups.filter((group) => group.keywords.length)).toHaveLength(44);
  expect(new Set(groups.map((group) => group.slug)).size).toBe(149);
});

it('matches an assigned alias only to the active group and its specific services', () => {
  expect(vendorCatalogueKeywordIds(nodes, '  BANQET   HALL ')).toEqual(['banquet', 'wedding-hall']);
  expect(vendorCatalogueKeywordIds(nodes, 'Personal Loans')).toEqual([]);
  expect(vendorCatalogueKeywordIds(nodes.filter(({ id }) => id !== 'banquet'), 'Banqet Hall')).toEqual([]);
});

it('uses category membership, not profile text, for an exact mapped customer search', async () => {
  const findMany = jest.fn().mockResolvedValue([]);
  const discovery = new DiscoveryService({
    business: { findMany, count: jest.fn().mockResolvedValue(0) },
    businessCategory: { findMany: jest.fn().mockResolvedValue(nodes) },
  } as unknown as PrismaService);
  await discovery.search({ q: 'Banqet Hall' });
  expect(findMany.mock.calls[0][0].where).toEqual({
    status: 'ACTIVE', vendorStatus: 'APPROVED', ...categoryMembershipWhere(['banquet', 'wedding-hall']),
  });
  await discovery.search({ q: 'Sunrise Studio' });
  expect(findMany.mock.calls[1][0].where.OR).toContainEqual({ name: { contains: 'Sunrise Studio', mode: 'insensitive' } });
});
