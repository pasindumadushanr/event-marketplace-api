import { DiscoveryService } from './discovery.service';
import { PrismaService } from '../prisma/prisma.service';

it('shows manual bookings as unavailable on the customer profile without returning booking records', async () => {
  const service = new DiscoveryService({
    business: { findFirst: jest.fn().mockResolvedValue({
      id: 'b1', reviews: [], packages: [],
      profileSettings: { blockedDates: ['2099-01-01'], manuallyBookedDates: ['2099-01-02'] },
      bookings: [{ date: new Date('2099-01-03') }],
    }) },
  } as unknown as PrismaService);
  const profile = await service.getVendorProfile('studio');
  expect(profile?.unavailableDates).toEqual(['2099-01-01', '2099-01-02', '2099-01-03']);
  expect(profile).not.toHaveProperty('bookings');
});

describe('Discovery category search', () => {
  const findMany = jest.fn().mockResolvedValue([]);
  const count = jest.fn().mockResolvedValue(0);
  const local = {
    OR: [
      { city: { equals: 'Colombo', mode: 'insensitive' } },
      { district: { equals: 'Colombo', mode: 'insensitive' } },
    ],
  };
  const islandWide = { profileSettings: { path: ['servesIslandWide'], equals: true } };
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
    business: { findMany, count },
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
    await service.search({ q: '  TrAnSpOrT  ', city: 'Colombo', sortBy: 'PRICE_ASC' });
    const contains = { contains: 'TrAnSpOrT', mode: 'insensitive' };
    expect(findMany.mock.calls[0][0].where).toEqual({ AND: [{
      status: 'ACTIVE',
      vendorStatus: 'APPROVED',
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
    }, { OR: [local, islandWide] }] });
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
    await service.search({ categoryId: 's', city: 'Colombo', q: 'Classic', sortBy: 'PRICE_ASC' });
    const query = findMany.mock.calls[0][0].where;
    expect(query.AND[0]).toMatchObject({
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
    });
    expect(query.AND[1]).toEqual({ OR: [local, islandWide] });
  });
  it('paginates city or district matches before island-wide vendors without duplicates', async () => {
    const baseRow = { packages: [], reviews: [] };
    count.mockResolvedValueOnce(2).mockResolvedValueOnce(4);
    findMany
      .mockResolvedValueOnce([
        { ...baseRow, id: 'city-match', city: 'Colombo', district: 'Colombo' },
        { ...baseRow, id: 'district-match', city: 'Kaduwela', district: 'Colombo', profileSettings: { servesIslandWide: true } },
      ])
      .mockResolvedValueOnce([{ ...baseRow, id: 'remote', city: null, district: 'Matara', profileSettings: { servesIslandWide: true } }]);
    const result = await service.search({ city: ' Colombo ', limit: 3 });
    expect(result.data.map(({ id, servesIslandWide }) => ({ id, servesIslandWide }))).toEqual([
      { id: 'city-match', servesIslandWide: false },
      { id: 'district-match', servesIslandWide: true },
      { id: 'remote', servesIslandWide: true },
    ]);
    expect(result.meta).toMatchObject({ total: 4 });
    expect(findMany.mock.calls[0][0]).toMatchObject({ where: { AND: [expect.anything(), local] }, skip: 0, take: 2 });
    expect(findMany.mock.calls[1][0]).toMatchObject({
      where: { AND: [expect.anything(), { AND: [
        islandWide,
        { OR: [{ city: null }, { city: { not: 'Colombo', mode: 'insensitive' } }] },
        { OR: [{ district: null }, { district: { not: 'Colombo', mode: 'insensitive' } }] },
      ] }] },
      skip: 0, take: 1,
    });
  });
  it('keeps local vendors first when sorting by price', async () => {
    findMany.mockResolvedValueOnce([
      { id: 'remote', city: 'Matara', packages: [{ price: 100 }], reviews: [], profileSettings: { servesIslandWide: true } },
      { id: 'local', city: 'COLOMBO', packages: [{ price: 250 }], reviews: [] },
    ]);
    const result = await service.search({ city: 'Colombo', sortBy: 'PRICE_ASC' });
    expect(result.data.map(({ id }) => id)).toEqual(['local', 'remote']);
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
