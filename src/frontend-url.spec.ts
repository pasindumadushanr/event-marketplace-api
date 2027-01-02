import { frontendUrl, isDriveConsentPost } from './frontend-url';
import { EmailTemplates } from './email/email.templates';
describe('API-hosted Drive consent', () => {
  const api = 'https://api.example.com';
  const path = '/memories/connect';
  it('accepts only the configured HTTPS origin on the form POST', () => {
    expect(isDriveConsentPost('POST', path, api, api)).toBe(true);
    expect(isDriveConsentPost('GET', path, api, api)).toBe(false);
    expect(isDriveConsentPost('POST', '/admin', api, api)).toBe(false);
    expect(isDriveConsentPost('POST', path, api, undefined)).toBe(false);
    expect(isDriveConsentPost('POST', path, api + '.example.org', api)).toBe(false);
    for (const value of ['null', 'http://api.example.com', api + '/path', '*'])
      expect(isDriveConsentPost('POST', path, value, value)).toBe(false);
  });
});
describe('Official frontend domain', () => {
  const original = process.env.FRONTEND_URL;
  afterEach(() => {
    if (original === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = original;
  });
  it.each([
    'https://www.luxeevents.fun/path',
    'https://luxeevents.fun',
    'https://www.nakathata.lk',
    'https://event-marketplace-web-woad.vercel.app',
    'https://event-marketplace-web-woad.vercel.app/vendor/login',
    'javascript:alert(1)',
    'invalid',
  ])('uses canonical for %s', (value) => {
    process.env.FRONTEND_URL = value;
    expect(frontendUrl()).toBe('https://nakathata.lk');
  });
  it('defaults to the official domain', () => {
    delete process.env.FRONTEND_URL;
    expect(frontendUrl()).toBe('https://nakathata.lk');
  });
  it('preserves local development origins but strips paths', () => {
    process.env.FRONTEND_URL = 'http://localhost:3000/path';
    expect(frontendUrl()).toBe('http://localhost:3000');
  });
  it('preserves unrelated staging origins', () => {
    process.env.FRONTEND_URL = 'https://staging.example.com';
    expect(frontendUrl()).toBe('https://staging.example.com');
  });
  it('puts the official domain in new vendor dashboard and message emails', () => {
    process.env.FRONTEND_URL = 'https://event-marketplace-web-woad.vercel.app';
    expect(EmailTemplates.getVendorApprovalTemplate('Vendor')).toContain(
      'href="https://nakathata.lk/vendor"',
    );
    expect(EmailTemplates.getNewMessageNotificationTemplate('Vendor', 'Guest', 'Hello')).toContain(
      'href="https://nakathata.lk/vendor/messages"',
    );
  });
});
