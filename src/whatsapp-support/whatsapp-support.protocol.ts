import { createHmac, timingSafeEqual } from 'node:crypto';

export type WhatsAppConfig = {
  appSecret: string;
  accessToken: string;
  verifyToken: string;
  accountId: string;
  phoneNumberId: string;
  graphVersion: string;
  monthlyLimit: number;
};

export function loadWhatsAppConfig(
  env: NodeJS.ProcessEnv,
): WhatsAppConfig | undefined {
  if (env.WA_SUPPORT_ENABLED !== 'true') return undefined;
  const need = (name: string, pattern: RegExp) => {
    const value = env[name]?.trim();
    if (!value || !pattern.test(value))
      throw new Error(`Missing or invalid ${name}`);
    return value;
  };
  const monthlyLimit = Number(env.WA_SUPPORT_MONTHLY_LIMIT ?? '1000');
  if (
    !Number.isInteger(monthlyLimit) ||
    monthlyLimit < 1 ||
    monthlyLimit > 1000
  ) {
    throw new Error(
      'WA_SUPPORT_MONTHLY_LIMIT must be an integer from 1 through 1000',
    );
  }
  return {
    appSecret: need('WA_SUPPORT_APP_SECRET', /^[\da-f]{32}$/i),
    accessToken: need('WA_SUPPORT_ACCESS_TOKEN', /^[\w-]{16,4096}$/),
    verifyToken: need('WA_SUPPORT_VERIFY_TOKEN', /^[\w-]{24,128}$/),
    accountId: need('WA_SUPPORT_ACCOUNT_ID', /^\d{8,30}$/),
    phoneNumberId: need('WA_SUPPORT_PHONE_NUMBER_ID', /^\d{8,30}$/),
    graphVersion: need('WA_SUPPORT_GRAPH_VERSION', /^v\d{1,3}\.\d+$/),
    monthlyLimit,
  };
}

export function safeMatch(a: unknown, b: string): boolean {
  if (typeof a !== 'string' || a.length !== b.length) return false;
  const first = Buffer.from(a);
  const second = Buffer.from(b);
  return first.length === second.length && timingSafeEqual(first, second);
}

export function verifyWhatsAppSignature(
  raw: Buffer | undefined,
  signature: unknown,
  secret: string,
): boolean {
  if (!raw) return false;
  return safeMatch(
    signature,
    `sha256=${createHmac('sha256', secret).update(raw).digest('hex')}`,
  );
}

export type CustomerText = {
  id: string;
  from: string;
  text: string;
  timestamp: number;
  alternate?: string;
  manual?: boolean;
};

const isPhone = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9]\d{5,14}$/.test(value);
const isScopedUser = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Z]{2}\.[A-Za-z0-9]{1,128}$/.test(value);

export function recipientFields(value: string): { to: string } | { recipient: string } {
  if (isPhone(value)) return { to: value };
  if (isScopedUser(value)) return { recipient: value };
  throw new Error('Invalid WhatsApp recipient');
}

const records = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is Record<string, unknown> =>
          !!item && typeof item === 'object',
      )
    : [];

export function readSupportEvents(
  payload: unknown,
  config: Pick<WhatsAppConfig, 'accountId' | 'phoneNumberId'>,
  now = Math.floor(Date.now() / 1000),
): CustomerText[] {
  if (!payload || typeof payload !== 'object') return [];
  const root = payload as Record<string, unknown>;
  if (root.object !== 'whatsapp_business_account') return [];
  const messages: CustomerText[] = [];
  for (const entry of records(root.entry)) {
    if (entry.id !== config.accountId) continue;
    for (const change of records(entry.changes)) {
      if (
        (change.field !== 'messages' && change.field !== 'smb_message_echoes') ||
        !change.value ||
        typeof change.value !== 'object'
      )
        continue;
      const value = change.value as {
        metadata?: { phone_number_id?: unknown };
        messages?: unknown;
        message_echoes?: unknown;
      };
      if (value.metadata?.phone_number_id !== config.phoneNumberId) continue;
      const manual = change.field === 'smb_message_echoes';
      for (const message of records(manual ? value.message_echoes : value.messages)) {
        if (!manual && message.type !== 'text') continue;
        const { id, timestamp } = message;
        const from = manual ? message.to : message.from;
        const scopedUser = manual ? message.to_user_id : message.from_user_id;
        const text = manual ? '' : (message.text as { body?: unknown } | undefined)?.body;
        const sentAt =
          typeof timestamp === 'string' && /^\d{1,12}$/.test(timestamp)
            ? Number(timestamp)
            : NaN;
        if (typeof id !== 'string' || !/^wamid\.[\w+=/\-]{1,510}$/.test(id))
          continue;
        const sender = isScopedUser(scopedUser) ? scopedUser : isPhone(from) ? from : undefined;
        if (!sender) continue;
        if (typeof text !== 'string' || (!manual && !text.trim()) || text.length > 4096)
          continue;
        if (
          !Number.isSafeInteger(sentAt) ||
          sentAt <= now - (manual ? 86400 : 900) ||
          sentAt > now + 120
        )
          continue;
        messages.push({ id, from: sender, text, timestamp: sentAt,
          ...(manual ? { manual: true } : {}),
          ...(isScopedUser(scopedUser) && isPhone(from) ? { alternate: from } : {}) });
      }
    }
  }
  return messages.sort((a, b) => a.timestamp - b.timestamp || Number(!!b.manual) - Number(!!a.manual));
}

export function readCustomerTexts(...args: Parameters<typeof readSupportEvents>) {
  return readSupportEvents(...args).filter(message => !message.manual);
}
