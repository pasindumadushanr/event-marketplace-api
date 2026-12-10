import { BadRequestException } from '@nestjs/common';
import { validEmail } from '../platform-settings/validation';

export const SERVICE_ACCOUNTS_KEY = 'PRIVATE_SERVICE_ACCOUNTS_V1';
const ids = new Set([
  'vercel', 'render', 'neon', 'github', 'analytics', 'search-console',
  'google-login', 'recaptcha', 'domain', 'cloudflare-dns', 'r2', 'cloudinary',
  'facebook', 'whatsapp', 'instagram', 'tiktok', 'youtube',
  'resend', 'business-inbox', 'vendor-applications',
]);

export function validateServiceAccounts(input: unknown): Record<string, string> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new BadRequestException('Service accounts must be an email list');
  }
  const entries = Object.entries(input);
  if (entries.length > ids.size) throw new BadRequestException('Too many entries');
  const result: Record<string, string> = {};
  for (const [id, value] of entries) {
    if (!ids.has(id) || typeof value !== 'string' || value.length > 254) {
      throw new BadRequestException('Invalid service account entry');
    }
    const email = value.trim();
    if (email && !validEmail(email)) throw new BadRequestException('Enter a valid email address');
    if (email) result[id] = email;
  }
  return result;
}
