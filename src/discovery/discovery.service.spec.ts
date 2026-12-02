import { DiscoveryService } from './discovery.service';
import { PrismaService } from '../prisma/prisma.service';

describe('Discovery category search', () => {
  const findMany = jest.fn().mockResolvedValue([]);
  const nodes = [
    {
      id: 'r',
      name: 'Wedding Cars & Transport',
      slug: 'wedding-cars-transport',
      parentId: null,
      status: 'ACTIVE',
    },
    { id: 'c', name: 'Wedding Cars', slug: 'wedding-cars', parentId: 'r', status: 'ACTIVE' },
    { id: 's', name: 'Vintage & Classic Cars', slug: 'vintage-classic-cars', parentId: 'c', status: 'ACTIVE' },
    { id: 'hidden', name: 'Hidden Transport', slug: 'hidden', parentId: 'r', status: 'INACTIVE' },
    { id: 'cake', name: 'Wedding Cakes', slug: 'wedding-cakes', parentId: null, status: 'ACTIVE' },
  ];
  const service = new DiscoveryService({
    businessCategory: { findMany: jest.fn().mockResolvedValue(nodes) },
    business: { findMany, count: jest.fn().mockResolvedValue(0) },
  } as unknown as PrismaService);
  beforeEach(() => jest.clearAllMocks());
  it('returns only public framing metadata alongside the original cover', async () => {
    findMany.mockResolvedValueOnce([{
      id: 'studio', coverImage: '/original.jpg', packages: [], reviews: [],
      profileSettings: { vendorCardCover: { mode: 'fill', x: 20, y: 95, zoom: 999, unused: 'discard' } },
    }]);
    const { data } = await service.search({});
    expect(data[0]).toMatchObject({ coverImage: '/original.jpg', vendorCardCover: { mode: 'fill', x: 20, y: 95, zoom: 250 } });
    expect(data[0].vendorCardCover).not.toHaveProperty('unused');
    expect(data[0]).not.toHaveProperty('profileSettings');
  });
  it('matches typed keywords against names, descriptions, active listings and selected categories', async () => {
    await service.search({ q: '  TrAnSpOrT  ', city: 'Colombo' });
    const contains = { contains: 'TrAnSpOrT', mode: 'insensitive' };
    expect(findMany.mock.calls[0][0].where).toEqual({
      status: 'ACTIVE',
      vendorStatus: 'APPROVED',
      city: { equals: 'Colombo', mode: 'insensitive' },
      OR: [
        { name: contains },
        { description: contains },
        { packages: { some: { status: 'ACTIVE', name: contains } } },
        { OR: [
          { categoryId: { in: ['r', 'c', 's'] } },
          ...['r', 'c', 's'].map((id) => ({
            profileSettings: { path: ['categoryIds'], array_contains: [id] },
          })),
        ] },
      ],
    });
  });
  it('ignores whitespace-only keywords and rejects oversized keywords', async () => {
    await service.search({ q: '   ' });
    expect(findMany.mock.calls[0][0].where).not.toHaveProperty('OR');
    await expect(service.search({ q: 'a'.repeat(121) })).rejects.toMatchObject({ status: 400 });
  });
  it('searches main category and descendants by slug', async () => {
    await service.search({ categorySlug: 'wedding-cars-transport' });
    expect(
      findMany.mock.calls[0][0].where.AND[0].OR[0].categoryId.in.sort(),
    ).toEqual(['c', 'r', 's']);
  });
  it('narrows to a service by ID and retains other filters', async () => {
    await service.search({ categoryId: 's', city: 'Colombo', q: 'Classic' });
    expect(findMany.mock.calls[0][0].where).toMatchObject({
      AND: [
        {
          OR: [
            { categoryId: { in: ['s'] } },
            {
              profileSettings: { path: ['categoryIds'], array_contains: ['s'] },
            },
          ],
        },
      ],
      city: { equals: 'Colombo', mode: 'insensitive' },
    });
  });
  it('returns no vendors for unknown or inactive categories, not all vendors', async () => {
    await service.search({ categorySlug: 'missing' });
    expect(findMany.mock.calls[0][0].where.AND[0].OR).toEqual([
      { categoryId: { in: [] } },
    ]);
    await service.search({ categoryId: 'hidden' });
    expect(findMany.mock.calls[1][0].where.AND[0].OR).toEqual([
      { categoryId: { in: [] } },
    ]);
  });
  it('resolves an old broad category slug', async () => {
    await service.search({ categorySlug: 'vehicle-rental' });
    expect(
      findMany.mock.calls[0][0].where.AND[0].OR[0].categoryId.in.sort(),
    ).toEqual(['c', 'r', 's']);
  });
});
