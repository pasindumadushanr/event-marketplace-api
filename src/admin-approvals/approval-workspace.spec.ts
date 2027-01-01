import 'reflect-metadata';
import { AdminApprovalsService } from './admin-approvals.service';
import { AdminApprovalsController } from './admin-approvals.controller';
import { applicationQuery } from './application-query';
import { EmailService } from '../email/email.service';
import { VendorBusinessService } from '../vendor-business/vendor-business.service';
import { profileReviewDigest } from '../vendor-business/profile-review';

const actor = {
  id: 'reviewer',
  firstName: 'Review',
  lastName: 'Team',
  role: { name: 'ADMIN' },
};
const categories: any[] = [
  { id: 'root', name: 'Photography', parentId: null, status: 'ACTIVE' },
  { id: 'child', name: 'Films', parentId: 'root', status: 'ACTIVE' },
];
function fixture() {
  const business: any = {
    id: 'b',
    name: 'Real vendor',
    vendorId: 'v',
    vendorStatus: 'UNDER_REVIEW',
    status: 'INACTIVE',
    categoryId: 'child',
    email: 'business@example.com',
    phone: '0771234567',
    description: 'Wedding photography and films',
    logo: 'https://example.com/logo.jpg',
    coverImage: 'https://example.com/cover.jpg',
    address: '100 Main Street',
    city: 'Colombo',
    profileSettings: { policies: { bookingPolicy: 'Contact us for availability' } },
    submittedAt: new Date(Date.now() - 5 * 86400000),
    vendor: {
      status: 'ACTIVE',
      emailVerified: true,
      email: 'vendor@example.com',
      firstName: '<Vendor>',
    },
  };
  business.profileSettings.profileReviewDigest = profileReviewDigest(business);
  const events: any[] = [];
  const db: any = {
    businessCategory: { findMany: jest.fn().mockResolvedValue(categories) },
    business: {
      findUnique: jest.fn(async () => business),
      findFirst: jest.fn(async () => business),
      findMany: jest.fn(async () => [business]),
      count: jest.fn().mockResolvedValue(1),
      updateMany: jest.fn(async ({ data }: any) => {
        Object.assign(business, data);
        return { count: 1 };
      }),
    },
    user: {
      findUnique: jest
        .fn()
        .mockResolvedValue({ firstName: 'Real', lastName: 'Vendor' }),
    },
    adminActivity: { create: jest.fn() },
    applicationReviewEvent: {
      create: jest.fn(async ({ data }: any) => {
        const event = {
          id: `event-${events.length}`,
          notificationStatus: 'NOT_REQUIRED',
          createdAt: new Date(),
          ...data,
        };
        events.unshift(event);
        return event;
      }),
      findUnique: jest.fn(async ({ where }: any) =>
        events.find((e) => e.id === where.id),
      ),
      findFirst: jest.fn(async ({ where }: any) =>
        events.find(
          (e) =>
            (!where.id || e.id === where.id) &&
            e.businessId === where.businessId &&
            where.action.in.includes(e.action),
        ),
      ),
      findMany: jest.fn(async () => events),
      count: jest.fn(async () => events.length),
      update: jest.fn(async ({ where, data }: any) =>
        Object.assign(
          events.find((e) => e.id === where.id),
          data,
        ),
      ),
      updateMany: jest.fn(async ({ where, data }: any) => {
        const event = events.find((e) => e.id === where.id);
        if (where.notificationAttemptAt instanceof Date) {
          if (event?.notificationStatus !== where.notificationStatus ||
              event.notificationAttemptAt !== where.notificationAttemptAt)
            return { count: 0 };
          Object.assign(event, data);
          return { count: 1 };
        }
        if (
          !event ||
          event.notificationStatus === 'SENT' ||
          event.notificationStatus === 'SENDING'
        )
          return { count: 0 };
        Object.assign(event, data);
        return { count: 1 };
      }),
    },
  };
  db.$transaction = jest.fn((fn: any) => fn(db));
  const provider = { sendMail: jest.fn().mockResolvedValue(true) };
  const email = new EmailService(provider);
  return {
    db,
    business,
    events,
    provider,
    email,
    service: new AdminApprovalsService(db, email),
  };
}
describe('Approval filters and queue', () => {
  it('includes waiting-for-information in Pending and all subcategories in category filters', () => {
    const result = applicationQuery(
      {
        district: ' Jaffna ',
        categoryId: 'root',
        q: 'cake',
        from: '2026-10-01',
        to: '2026-10-07',
        page: '2',
      },
      categories,
    );
    expect(result).toMatchObject({
      page: 2,
      pageSize: 25,
      where: {
        district: { equals: 'Jaffna', mode: 'insensitive' },
        AND: [
          {
            OR: [
              { categoryId: { in: ['root', 'child'] } },
              {
                profileSettings: {
                  path: ['categoryIds'],
                  array_contains: ['root'],
                },
              },
              {
                profileSettings: {
                  path: ['categoryIds'],
                  array_contains: ['child'],
                },
              },
            ],
          },
        ],
        vendorStatus: { in: ['UNDER_REVIEW', 'NEEDS_INFO'] },
      },
    });
    expect(result.where.OR).toHaveLength(4);
    expect(result.where.submittedAt).toEqual({
      gte: new Date('2026-09-30T18:30:00Z'),
      lt: new Date('2026-10-07T18:30:00Z'),
    });
  });
  it.each([
    { status: 'unknown' },
    { q: ['one', 'two'] },
    { page: '0' },
    { page: '1.1' },
    { from: '2026-02-30' },
    { from: 'bad-date' },
    { from: '2026-13-01' },
    { from: '2026-10-08', to: '2026-10-07' },
    { categoryId: 'missing' },
  ])('rejects invalid filter %#', (query) =>
    expect(() => applicationQuery(query, categories)).toThrow(),
  );
  it('paginates in the database oldest first with safe account projections and waiting days', async () => {
    const { service, db } = fixture();
    const result = await service.getApplications({ page: '2' });
    expect(result.items[0].waitingDays).toBe(5);
    const query = db.business.findMany.mock.calls[0][0];
    expect(query).toMatchObject({
      skip: 25,
      take: 25,
      orderBy: [{ submittedAt: 'asc' }, { id: 'asc' }],
    });
    expect(query.select.vendor).toEqual({
      select: { firstName: true, lastName: true, email: true },
    });
    expect(query.select).not.toHaveProperty('verificationDocs');
  });
  it('has administrator-only detail, note, review and retry routes', () => {
    expect(Reflect.getMetadata('roles', AdminApprovalsController)).toEqual([
      'ADMIN',
      'SUPER_ADMIN',
    ]);
    expect(
      Reflect.getMetadata('__guards__', AdminApprovalsController),
    ).toHaveLength(2);
  });
  it('returns a legacy array only for old frontend callers', async () => {
    const service: any = {
      getApplications: async () => ({ items: [{ id: 'b' }], total: 1 }),
    };
    const controller = new AdminApprovalsController(service);
    expect(
      await controller.getApplications({ status: 'UNDER_REVIEW' }),
    ).toEqual([{ id: 'b' }]);
    expect(await controller.getApplications({ workspace: '1' })).toHaveProperty(
      'total',
      1,
    );
  });
});
describe('Review decisions, privacy and notifications', () => {
  it('retries a failed submission email to admin without changing the profile or sending twice', async () => {
    const { service, business, events, provider, db } = fixture();
    events.push({
      id: 'submitted',
      businessId: business.id,
      action: 'SUBMITTED',
      actorName: 'Vendor',
      notificationStatus: 'FAILED',
    });
    await expect(service.retryNotification('b', 'submitted', actor))
      .resolves.toEqual({ notification: 'SENT' });
    expect(business).toMatchObject({ vendorStatus: 'UNDER_REVIEW', status: 'INACTIVE' });
    expect(db.business.updateMany).not.toHaveBeenCalled();
    expect(provider.sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'admineventmarketplace@gmail.com',
      subject: 'New Vendor Application Submitted - Nakathata.lk',
    }));
    await expect(service.retryNotification('b', 'submitted', actor))
      .rejects.toMatchObject({ status: 409 });
    expect(provider.sendMail).toHaveBeenCalledTimes(1);
  });
  it('does not resend a submission email once the application has been reviewed', async () => {
    const { service, business, events, provider } = fixture();
    business.vendorStatus = 'APPROVED';
    events.push({
      id: 'submitted', businessId: business.id,
      action: 'SUBMITTED', notificationStatus: 'FAILED',
    });
    await expect(service.retryNotification('b', 'submitted', actor))
      .resolves.toEqual({ notification: 'SUPERSEDED' });
    expect(provider.sendMail).not.toHaveBeenCalled();
  });
  it('approves and publishes together without awarding a verification badge, then emails the vendor', async () => {
    const { service, db, business, provider } = fixture();
    const result = await service.approveApplication('b', actor, business.submittedAt.toISOString());
    expect(result.notification).toBe('SENT');
    expect(business.vendorStatus).toBe('APPROVED');
    expect(business.status).toBe('ACTIVE');
    expect(db.business.updateMany.mock.calls[0][0].data).toMatchObject({
      vendorStatus: 'APPROVED',
      status: 'ACTIVE',
    });
    expect(db.business.updateMany.mock.calls[0][0].data).not.toHaveProperty(
      'isVerified',
    );
    expect(provider.sendMail.mock.calls[0][0]).toMatchObject({
      to: 'vendor@example.com',
      subject: 'Your vendor profile is approved and live - Nakathata.lk',
    });
    expect(provider.sendMail.mock.calls[0][0].html).toContain(
      'Your page is now live on Nakathata.lk.',
    );
    expect(provider.sendMail.mock.calls[0][0].html).toContain(
      'you don’t need to publish it yourself',
    );
    expect(provider.sendMail.mock.calls[0][0].html).toContain(
      '/vendor"',
    );
  });
  it('keeps the page live when email fails, and does not falsely announce a hidden page on retry', async () => {
    const { service, business, provider } = fixture();
    provider.sendMail.mockResolvedValueOnce(false);
    const result = await service.approveApplication('b', actor, business.submittedAt.toISOString());
    expect(result.notification).toBe('FAILED');
    expect(business.status).toBe('ACTIVE');
    business.status = 'INACTIVE';
    await expect(service.retryNotification('b', result.eventId, actor)).resolves.toMatchObject({ notification: 'SENT' });
    expect(provider.sendMail.mock.calls[1][0].html).not.toContain('Your page is now live');
    expect(business.status).toBe('INACTIVE');
  });
  it('publishes a basic submitted listing immediately on admin approval', async () => {
    const { service, business } = fixture();
    Object.assign(business, {logo:null, coverImage:null, description:null, city:null, address:null, profileSettings:{}});
    business.profileSettings.profileReviewDigest = profileReviewDigest(business);
    await service.approveApplication('b', actor, business.submittedAt.toISOString());
    expect(business).toMatchObject({vendorStatus:'APPROVED',status:'ACTIVE'});
  });
  it.each([
    ['unverified email', (business) => { business.vendor.emailVerified = false; }, 400],
    ['missing review snapshot', (business) => { delete business.profileSettings.profileReviewDigest; }, 409],
    ['outdated review timestamp', (business) => { business.submittedAt = new Date(); }, 409],
  ])('keeps a profile private with %s', async (_issue, change, status) => {
    const { service, db, business, provider } = fixture();
    const submittedAt = business.submittedAt.toISOString();
    change(business);
    await expect(service.approveApplication('b', actor, submittedAt)).rejects.toMatchObject({ status });
    expect(business.status).toBe('INACTIVE');
    expect(db.business.updateMany).not.toHaveBeenCalled();
    expect(provider.sendMail).not.toHaveBeenCalled();
  });
  it('does not let an administrator approve a draft or a stale submission', async () => {
    const { service, business, db } = fixture();
    business.vendorStatus = 'PENDING';
    await expect(service.approveApplication('b', actor)).rejects.toMatchObject({ status: 409 });
    business.vendorStatus = 'UNDER_REVIEW';
    business.description = 'Edited after submission';
    await expect(service.approveApplication('b', actor, business.submittedAt.toISOString()))
      .rejects.toMatchObject({ status: 409 });
    expect(db.business.updateMany).not.toHaveBeenCalled();
  });
  it('rejects and emails an escaped reason, retaining an attributed history and redacted general audit', async () => {
    const { service, business, db, events, provider } = fixture();
    await service.rejectApplication('b', '<script>private</script>', actor);
    expect(business).toMatchObject({
      vendorStatus: 'REJECTED',
      status: 'INACTIVE',
      rejectionReason: '<script>private</script>',
    });
    expect(events[0]).toMatchObject({
      actorId: actor.id,
      actorName: 'Review Team',
      action: 'REJECTED',
      notificationStatus: 'SENT',
    });
    expect(provider.sendMail.mock.calls[0][0].html).toContain(
      '&lt;script&gt;private&lt;/script&gt;',
    );
    expect(JSON.stringify(db.adminActivity.create.mock.calls)).not.toContain(
      'private',
    );
  });
  it('requests details without rejecting, and stores the vendor-visible request', async () => {
    const { service, business, events } = fixture();
    await service.requestInformation(
      'b',
      'Upload your registration document',
      actor,
    );
    expect(business).toMatchObject({
      vendorStatus: 'NEEDS_INFO',
      informationRequest: 'Upload your registration document',
      rejectionReason: null,
      status: 'INACTIVE',
    });
    expect(events[0].action).toBe('INFORMATION_REQUESTED');
  });
  it('saves internal notes without sending or putting their contents in general audit history', async () => {
    const { service, events, db, provider } = fixture();
    await service.addNote('b', 'Private reviewer concern', actor);
    expect(events[0]).toMatchObject({
      action: 'NOTE',
      message: 'Private reviewer concern',
      notificationStatus: 'NOT_REQUIRED',
    });
    expect(provider.sendMail).not.toHaveBeenCalled();
    expect(JSON.stringify(db.adminActivity.create.mock.calls)).not.toContain(
      'Private reviewer concern',
    );
  });
  it('does not lose a decision when email fails and lets admins retry without duplicating decisions', async () => {
    const { service, provider, events, business, db } = fixture();
    provider.sendMail.mockResolvedValueOnce(false);
    expect(
      (await service.rejectApplication('b', 'Invalid registration', actor))
        .notification,
    ).toBe('FAILED');
    expect(business.vendorStatus).toBe('REJECTED');
    expect(events[0].notificationStatus).toBe('FAILED');
    expect(
      (await service.retryNotification('b', events[0].id, actor)).notification,
    ).toBe('SENT');
    expect(db.business.updateMany).toHaveBeenCalledTimes(1);
    expect(events).toHaveLength(1);
    await expect(
      service.retryNotification('b', events[0].id, actor),
    ).rejects.toMatchObject({ status: 409 });
  });
  it('will not retry a private note as an email', async () => {
    const { service, events, provider } = fixture();
    await service.addNote('b', 'Secret note', actor);
    await expect(
      service.retryNotification('b', events[0].id, actor),
    ).rejects.toMatchObject({ status: 404 });
    expect(provider.sendMail).not.toHaveBeenCalled();
  });
  it('suppresses an old notification after resubmission', async () => {
    const { service, provider, events, business } = fixture();
    provider.sendMail.mockResolvedValueOnce(false);
    await service.rejectApplication('b', 'Please fix', actor);
    business.vendorStatus = 'UNDER_REVIEW';
    expect(
      (await service.retryNotification('b', events[0].id, actor)).notification,
    ).toBe('SUPERSEDED');
    expect(provider.sendMail).toHaveBeenCalledTimes(1);
  });
  it('detects another reviewer’s concurrent decision and sends no notification', async () => {
    const { service, db, business, provider } = fixture();
    db.business.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.approveApplication('b', actor, business.submittedAt.toISOString())).rejects.toMatchObject({
      status: 409,
    });
    expect(db.business.updateMany).toHaveBeenCalled();
    expect(db.applicationReviewEvent.create).not.toHaveBeenCalled();
    expect(provider.sendMail).not.toHaveBeenCalled();
  });
  it.each(['APPROVED', 'REJECTED', 'NEEDS_INFO', 'SUSPENDED'])(
    'prevents a decision on %s before resubmission',
    async (state) => {
      const { service, business, provider } = fixture();
      business.vendorStatus = state;
      await expect(
        service.approveApplication('b', actor),
      ).rejects.toMatchObject({ status: 409 });
      expect(provider.sendMail).not.toHaveBeenCalled();
    },
  );
  it('blocks approval for a suspended vendor account', async () => {
    const { service, business } = fixture();
    business.vendor.status = 'SUSPENDED';
    await expect(service.approveApplication('b', actor)).rejects.toMatchObject({
      status: 400,
    });
  });
  it.each(['', ' ', 'x'.repeat(2001)])(
    'requires a clear bounded reason/request/note %#',
    async (text) => {
      const { service, db } = fixture();
      await expect(
        service.rejectApplication('b', text, actor),
      ).rejects.toMatchObject({ status: 400 });
      await expect(
        service.requestInformation('b', text, actor),
      ).rejects.toMatchObject({ status: 400 });
      await expect(service.addNote('b', text, actor)).rejects.toMatchObject({
        status: 400,
      });
      expect(db.business.updateMany).not.toHaveBeenCalled();
    },
  );
  it('returns complete admin detail using safe account fields and bounded history', async () => {
    const { service, db } = fixture();
    const result = await service.getApplication('b', '2');
    expect(result.application.waitingDays).toBe(5);
    expect(db.applicationReviewEvent.findMany.mock.calls[0][0]).toMatchObject({
      skip: 25,
      take: 25,
    });
    expect(
      db.business.findUnique.mock.calls[0][0].select.vendor.select,
    ).not.toHaveProperty('password');
    await expect(service.getApplication('b', '0')).rejects.toMatchObject({
      status: 400,
    });
  });
});
describe('Vendor corrections and resubmission', () => {
  it.each(['NEEDS_INFO', 'REJECTED'])(
    'saves %s corrections privately until the vendor explicitly requests review',
    async (state) => {
      const { db, business, email, events, provider } = fixture();
      db.business.update = jest.fn(async ({ data }) => Object.assign(business, data));
      business.vendorStatus = state;
      await new VendorBusinessService(db, email).resubmitOnboarding('v', {
        name: 'Updated business',
      });
      expect(business).toMatchObject({
        vendorStatus: state,
        status: 'INACTIVE',
        name: 'Updated business',
      });
      expect(db.business.updateMany).not.toHaveBeenCalled();
      expect(events).toHaveLength(0);
      expect(provider.sendMail).not.toHaveBeenCalled();
    },
  );
  it('rejects privileged fields and duplicate resubmission of an approved application', async () => {
    const { db, business, email } = fixture();
    const service = new VendorBusinessService(db, email);
    await expect(
      service.resubmitOnboarding('v', { vendorStatus: 'APPROVED' }),
    ).rejects.toMatchObject({ status: 400 });
    business.vendorStatus = 'APPROVED';
    await expect(
      service.resubmitOnboarding('v', { name: 'Hello' }),
    ).rejects.toMatchObject({ status: 409 });
    expect(db.business.updateMany).not.toHaveBeenCalled();
  });
});
