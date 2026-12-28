import {
  StudioOtpController,
  StudioStaffController,
} from './studio-staff.controller';
import { DesignAccess } from '../design-studio.controller';
import { StudioAccessGuard } from '../invitations/studio-access.guard';
import { UsersService } from '../users/users.service';

function fixture() {
  const user = {
    id: 'customer',
    role: { name: 'CUSTOMER' },
    email: 'test@example.com',
    emailVerified: true,
    sessionVersion: 3,
    status: 'ACTIVE',
  };
  const grant = { design: true, invitation: false, version: 'one' };
  const db: any = {
    studioGrant: {
      findUnique: jest.fn().mockResolvedValue(grant),
      upsert: jest.fn(),
      deleteMany: jest.fn(),
    },
    user: {
      findUnique: jest.fn().mockResolvedValue(user),
      update: jest.fn(),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    designStudioMember: { findUnique: jest.fn().mockResolvedValue({}) },
    invitationStudioMember: { findUnique: jest.fn().mockResolvedValue({}) },
    adminActivity: { create: jest.fn() },
    $transaction: (f: any) => f(db),
  };
  const jwt = { sign: jest.fn().mockReturnValue('scoped') };
  const otp = new StudioOtpController(
    db,
    { sendMail: jest.fn().mockResolvedValue(true) } as any,
    new UsersService(db),
    jwt as any,
  );
  const staff = new StudioStaffController(db);
  const ctx = (claims = {}) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ user: { ...user, ...claims } }),
      }),
    }) as any;
  return { db, user, jwt, staff, otp, ctx };
}

it('rejects ordinary customer sessions in both studios, even with a grant', async () => {
  const { db, ctx } = fixture();
  for (const guard of [new DesignAccess(db), new StudioAccessGuard(db)])
    expect(await guard.canActivate(ctx())).toBe(false);
});
it('isolates the selected studio and denies revoked and reissued grants', async () => {
  const { db, ctx } = fixture();
  const design = new DesignAccess(db),
    invitation = new StudioAccessGuard(db);
  const proof = ctx({ studio: 'design', grantVersion: 'one' });
  expect(await design.canActivate(proof)).toBe(true);
  expect(await invitation.canActivate(proof)).toBe(false);
  db.studioGrant.findUnique.mockResolvedValue(null);
  expect(await design.canActivate(proof)).toBe(false);
  db.studioGrant.findUnique.mockResolvedValue({
    design: true,
    invitation: true,
    version: 'two',
  });
  expect(await design.canActivate(proof)).toBe(false);
  expect(
    await invitation.canActivate(
      ctx({ studio: 'invitation', grantVersion: 'two' }),
    ),
  ).toBe(true);
});
it('issues a scoped token only after atomic OTP consumption, without rotating customer sessions', async () => {
  const { user, otp, db, jwt } = fixture();
  await expect(
    otp.request({ user }, { studio: 'invitation' }),
  ).rejects.toThrow();
  await otp.request({ user }, { studio: 'design' });
  const data = db.user.update.mock.calls[0][0].data;
  expect(data.otpPurpose).toBe('STUDIO:design:one');
  const input = { studio: 'design' as const, otp: data.emailVerificationOtp };
  await otp.verify({ user }, input);
  expect(db.user.updateMany.mock.calls[0][0].where).toMatchObject({
    otpPurpose: data.otpPurpose,
    emailVerificationOtp: input.otp,
  });
  expect(jwt.sign.mock.calls[0][0]).toMatchObject({
    studio: 'design',
    grantVersion: 'one',
    sv: 3,
  });
  db.user.updateMany.mockResolvedValue({ count: 0 });
  await expect(otp.verify({ user }, input)).rejects.toThrow();
  expect(jwt.sign).toHaveBeenCalledTimes(1);
});
it('only allows approved managers to assign or remove verified customer grants', async () => {
  const { staff, db, user } = fixture();
  const input = { email: user.email, design: true, invitation: true };
  await expect(staff.save({ user }, input)).rejects.toThrow();
  const manager = { user: { id: 'admin', role: { name: 'ADMIN' } } };
  db.invitationStudioMember.findUnique.mockResolvedValueOnce(null);
  await expect(staff.save(manager, input)).rejects.toThrow();
  db.user.findUnique.mockResolvedValueOnce({ ...user, emailVerified: false });
  await expect(staff.save(manager, input)).rejects.toThrow();
  await staff.save(manager, input);
  expect(db.studioGrant.upsert).toHaveBeenCalledTimes(1);
  await staff.save(manager, { ...input, design: false, invitation: false });
  expect(db.studioGrant.deleteMany).toHaveBeenCalledWith({
    where: { userId: user.id },
  });
  expect(db.adminActivity.create).toHaveBeenCalledTimes(2);
  expect(db.user.update).not.toHaveBeenCalled();
});
