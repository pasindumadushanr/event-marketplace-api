import { GUARDS_METADATA } from '@nestjs/common/constants';
import { AdminCmsController } from './admin-cms.controller';
import { AdminCmsService } from './admin-cms.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../roles/guards/roles.guard';
import { ROLES_KEY } from '../roles/decorators/roles.decorator';
import { SERVICE_ACCOUNTS_KEY, validateServiceAccounts } from './service-accounts';

describe('Private service accounts', () => {
  const getSetting = jest.fn();
  const upsertSetting = jest.fn();
  const controller = new AdminCmsController({ getSetting, upsertSetting } as unknown as AdminCmsService);

  beforeEach(() => jest.resetAllMocks());

  it.each(['getServiceAccounts', 'saveServiceAccounts'] as const)('restricts %s to super admins', (name) => {
    const handler = AdminCmsController.prototype[name];
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([JwtAuthGuard, RolesGuard]);
    expect(Reflect.getMetadata(ROLES_KEY, handler)).toEqual(['SUPER_ADMIN']);
  });

  it('does not allow the general or public settings routes to expose or overwrite the register', async () => {
    await expect(controller.getSetting(SERVICE_ACCOUNTS_KEY)).rejects.toThrow('Public setting not found');
    await expect(controller.getPrivateSetting(SERVICE_ACCOUNTS_KEY)).rejects.toThrow();
    await expect(controller.upsertSetting(SERVICE_ACCOUNTS_KEY, { value: {} }, { user: {} })).rejects.toThrow();
    expect(getSetting).not.toHaveBeenCalled();
    expect(upsertSetting).not.toHaveBeenCalled();
  });

  it('accepts only the listed service identifiers and email addresses', async () => {
    const addresses = { neon: 'admin@example.com' };
    const user = { id: 'admin' };
    expect(validateServiceAccounts({ neon: ' admin@example.com ', r2: '' })).toEqual(addresses);
    expect(() => validateServiceAccounts({ unknown: 'admin@example.com' })).toThrow();
    expect(() => validateServiceAccounts({ neon: 'not-an-email' })).toThrow();
    expect(() => validateServiceAccounts({ neon: { password: 'never' } })).toThrow();
    getSetting.mockResolvedValue(addresses);
    await expect(controller.getServiceAccounts()).resolves.toEqual(addresses);
    await controller.saveServiceAccounts(addresses, { user });
    expect(upsertSetting).toHaveBeenCalledWith(SERVICE_ACCOUNTS_KEY, addresses, user);
  });
});
