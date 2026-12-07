import { VendorBusinessService } from './vendor-business.service';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { profileReviewDigest } from './profile-review';

describe('VendorBusinessService', () => {
  const findFirst = jest.fn();
  const findUnique = jest.fn();
  const update = jest.fn();
  const prisma = {
    business: { findFirst, update },
    user: { findUnique },
  } as unknown as PrismaService;
  const service = new VendorBusinessService(prisma, {} as EmailService);

  beforeEach(() => jest.resetAllMocks());

  it('loads the vendor-owned profile without selecting category hierarchy fields', async () => {
    const business = {
      id: 'business-1',
      vendorId: 'vendor-1',
      category: { name: 'Wedding Cars' },
    };
    findFirst.mockImplementation(async (query) => {
      expect(query.where).toEqual({ vendorId: 'vendor-1' });
      expect(query.include.category.select.name).toBe(true);
      expect(query.include.category.select).not.toHaveProperty('parentId');
      return business;
    });
    await expect(service.getMyBusiness('vendor-1')).resolves.toMatchObject(
      business,
    );
  });

  it('rejects invalid business coordinates before touching the database', async () => {
    await expect(
      service.updateMyBusiness('vendor-1', {
        profileSettings: { location: { latitude: 95, longitude: 80 } },
      }),
    ).rejects.toMatchObject({ status: 400 });
    expect(findFirst).not.toHaveBeenCalled();
  });

  it('rejects invalid manual booking dates before touching the database', async () => {
    await expect(service.updateMyBusiness('vendor-1', {
      profileSettings: { manuallyBookedDates: ['2027-02-30'] },
    })).rejects.toMatchObject({ status: 400 });
    expect(findFirst).not.toHaveBeenCalled();
  });

  it('preserves a manual booking when saving a separate range of blocked dates', async () => {
    findFirst.mockResolvedValue({ id: 'b1', profileSettings: { manuallyBookedDates: ['2099-01-02'] } });
    await service.updateMyBusiness('vendor-1', { profileSettings: { blockedDates: ['2099-01-01'] } });
    expect(update.mock.calls[0][0].data.profileSettings).toEqual({
      blockedDates: ['2099-01-01'], manuallyBookedDates: ['2099-01-02'],
    });
  });

  it('saves or clears coordinates without losing other profile settings', async () => {
    const point = { latitude: 6.9, longitude: 79.8 };
    findFirst.mockResolvedValue({
      id: 'b1',
      profileSettings: { policies: { bookingPolicy: 'Call first' } },
    });
    update.mockResolvedValue({ id: 'b1' });
    await service.updateMyBusiness('vendor-1', {
      profileSettings: { location: point },
    });
    expect(update.mock.calls[0][0]).toMatchObject({
      where: { id: 'b1' },
      data: {
        profileSettings: {
          location: point,
          policies: { bookingPolicy: 'Call first' },
        },
      },
    });
    findFirst.mockResolvedValue({
      id: 'b1',
      profileSettings: {
        location: point,
        policies: { bookingPolicy: 'Call first' },
      },
    });
    await service.updateMyBusiness('vendor-1', {
      profileSettings: { location: null },
    });
    expect(update.mock.calls[1][0].data.profileSettings).toEqual({
      location: null,
      policies: { bookingPolicy: 'Call first' },
    });
  });

  it('stores bounded card framing separately from the original photo', async () => {
    findFirst.mockResolvedValue({ id: 'b1', coverImage: '/original.jpg', profileSettings: { policies: { bookingPolicy: 'Call first' } } });
    const frame = { mode: 'fill', x: 140, y: 25, zoom: 150, unused: 'discard' };
    await service.updateMyBusiness('vendor-1', { profileSettings: { vendorCardCover: frame } });
    expect(update.mock.calls[0][0].data).toEqual({
      profileSettings: { policies: { bookingPolicy: 'Call first' }, vendorCardCover: { mode: 'fill', x: 100, y: 25, zoom: 150 } },
    });
    findFirst.mockResolvedValue({ id: 'b1', coverImage: '/original.jpg', profileSettings: { vendorCardCover: frame } });
    await service.updateMyBusiness('vendor-1', { coverImage: '/replacement.jpg' });
    expect(update.mock.calls[1][0].data).toEqual({ coverImage: '/replacement.jpg', profileSettings: { vendorCardCover: { mode: 'fit', x: 50, y: 50, zoom: 100 } } });
  });

  it('does not fabricate a profile when onboarding has not started', async () => {
    findFirst.mockResolvedValue(null);
    await expect(service.getMyBusiness('vendor-1')).rejects.toMatchObject({
      status: 404,
    });
  });

  it('lets a vendor opt in and out of island-wide service without changing their location', async () => {
    findFirst.mockResolvedValue({
      id: 'b1',
      city: 'Matara',
      profileSettings: { policies: { bookingPolicy: 'Call first' } },
    });
    for (const servesIslandWide of [true, false]) {
      await service.updateMyBusiness('vendor-1', { profileSettings: { servesIslandWide } });
    }
    expect(update.mock.calls.map(([{ data }]) => data)).toEqual([true, false].map((servesIslandWide) => ({
      profileSettings: { policies: { bookingPolicy: 'Call first' }, servesIslandWide },
    })));
    await expect(service.updateMyBusiness('vendor-1', {
      profileSettings: { servesIslandWide: 'true' },
    })).rejects.toMatchObject({ status: 400 });
  });

  it('saves separate profile banner framing without replacing the card cover', async () => {
    const vendorCardCover = { mode: 'fill', x: 20, y: 80, zoom: 150 };
    findFirst.mockResolvedValue({ id: 'b1', coverImage: '/uploads/business/card.jpg', profileSettings: { vendorCardCover } });
    await service.updateMyBusiness('vendor-1', { profileSettings: {
      profileBannerImage: '/uploads/business/banner.jpg',
      profileBannerFrame: { x: 90, y: -10, zoom: 400 },
    } });
    expect(update.mock.calls[0][0].data).toEqual({ profileSettings: {
      vendorCardCover,
      profileBannerImage: '/uploads/business/banner.jpg',
      profileBannerFrame: { mode: 'fill', x: 90, y: 0, zoom: 250 },
    } });
    await expect(service.updateMyBusiness('vendor-1', {
      profileSettings: { profileBannerImage: 'javascript:alert(1)' },
    })).rejects.toMatchObject({ status: 400 });
  });

  it('preserves real database failures', async () => {
    findFirst.mockRejectedValue({ code: 'P1001' });
    await expect(service.getMyBusiness('vendor-1')).rejects.toMatchObject({
      code: 'P1001',
    });
  });

  it('does not publish drafts or approve changes made after review', async () => {
    const profile = {
      id: 'b1', name: 'Wedding Studio', description: 'Photography',
      logo: '/logo.jpg', coverImage: '/cover.jpg', address: 'Main Road',
      city: 'Colombo', phone: '0771234567', email: 'vendor@example.com',
      profileSettings: { policies: { bookingPolicy: 'Call first' }, profileReviewDigest: '' },
      vendorStatus: 'PENDING',
    };
    findFirst.mockResolvedValue(profile);
    findUnique.mockResolvedValue({ emailVerified: true });
    await expect(service.publishMyBusiness('vendor-1')).rejects.toMatchObject({ status: 403 });
    profile.vendorStatus = 'APPROVED';
    profile.profileSettings.profileReviewDigest = profileReviewDigest(profile);
    profile.description = 'Different description';
    await expect(service.publishMyBusiness('vendor-1')).rejects.toMatchObject({ status: 409 });
    expect(update).not.toHaveBeenCalled();
    profile.description = 'Photography';
    await service.publishMyBusiness('vendor-1');
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ data: { status: 'ACTIVE' } }));
  });

  it('returns actual public visibility with the current approval status', async () => {
    findUnique.mockResolvedValue({ emailVerified: true });
    findFirst.mockResolvedValue({
      vendorStatus: 'APPROVED',
      status: 'ACTIVE',
      rejectionReason: null,
    });
    await expect(service.getOnboardingStatus('vendor-1')).resolves.toEqual({
      vendorStatus: 'APPROVED',
      status: 'ACTIVE',
      rejectionReason: null,
      emailVerified: true,
      reviewStale: false,
    });
    expect(findFirst.mock.calls[0][0].select).toEqual({
      vendorStatus: true,
      status: true,
      rejectionReason: true,
      informationRequest: true,
      submittedAt: true,
    });
  });

  it('prompts a vendor to resubmit an older review without a snapshot', async () => {
    findUnique.mockResolvedValue({ emailVerified: true });
    findFirst.mockResolvedValue({
      vendorStatus: 'UNDER_REVIEW',
      status: 'INACTIVE',
      profileSettings: {},
    });
    await expect(service.getOnboardingStatus('vendor-1')).resolves.toMatchObject({
      status: 'INACTIVE',
      reviewStale: true,
    });
  });
});
