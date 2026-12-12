import { createHmac } from 'node:crypto';
import { ForbiddenException } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import type { PrismaService } from '../prisma/prisma.service';
import { WhatsAppSupportController } from './whatsapp-support.controller';
import { nextReply } from './whatsapp-support.flow';
import {
  loadWhatsAppConfig,
  readCustomerTexts,
  readSupportEvents,
  recipientFields,
} from './whatsapp-support.protocol';
import { WhatsAppSupportService } from './whatsapp-support.service';

const config = {
  appSecret: 'b'.repeat(32),
  accessToken: 'private_fake_token_for_tests',
  verifyToken: 'c'.repeat(32),
  accountId: '100000001',
  phoneNumberId: '100000002',
  graphVersion: 'v27.0',
  monthlyLimit: 900,
};
const sampleText = {
  id: 'wamid.abcdef123=',
  from: '94710000000',
  type: 'text',
  timestamp: String(Math.floor(Date.now() / 1000)),
  text: { body: 'Hi' },
};
const event = (
  message = sampleText,
  field = 'messages',
  accountId = config.accountId,
  phoneNumberId = config.phoneNumberId,
) => ({
  object: 'whatsapp_business_account',
  entry: [
    {
      id: accountId,
      changes: [
        {
          field,
          value: {
            metadata: { phone_number_id: phoneNumberId },
            messages: [message],
          },
        },
      ],
    },
  ],
});

describe('WhatsApp customer support', () => {
  it.each(['language', 'menu', 'invitation'] as const)('hands free text off once at %s', step => {
    const result = nextReply({ step, language: step === 'language' ? undefined : 'en' }, 'How much?');
    expect(result.state.step).toBe('handoff');
    expect(result.text).toContain('our team');
    for (const text of ['Kandy', 'OK', '1', 'Thanks'])
      expect(nextReply(result.state, text).text).toBeUndefined();
    expect(nextReply(result.state, 'menu').text).toBeTruthy();
  });

  const echo = (to = sampleText.from) => ({
    object: 'whatsapp_business_account',
    entry: [{id: config.accountId, changes: [{field: 'smb_message_echoes', value: {
      metadata: {phone_number_id: config.phoneNumberId},
      message_echoes: [{id: 'wamid.manual', timestamp: sampleText.timestamp, from: '94722222222', to, type: 'image'}],
    }}]}],
  });
  it('uses only the echo recipient, never its business sender or message content', () => {
    expect(readSupportEvents(echo(),config)[0]).toMatchObject({manual:true,from:sampleText.from,text:''});
    expect(readSupportEvents(echo('invalid'),config)).toEqual([]);
    expect(readCustomerTexts(echo(),config)).toEqual([]);
    expect(readSupportEvents(echo(),config,Number(sampleText.timestamp)+86400)).toEqual([]);
  });
  it('starts in both languages and follows the requested menu', () => {
    const welcome = nextReply(undefined, 'Hi');
    expect(welcome.text).toContain('සිංහල');
    expect(welcome.text).toContain('English');
    const sinhala = nextReply(welcome.state, '1️⃣');
    expect(sinhala.state).toEqual({ step: 'menu', language: 'si' });
    expect(nextReply(sinhala.state, '3').text).toContain('/vendor/login');
    const english = nextReply(welcome.state, '2');
    expect(english.state).toEqual({ step: 'menu', language: 'en' });
    const invitation = nextReply(english.state, '4');
    expect(invitation.text).toContain('/invitation-templates');
    const selection = nextReply(invitation.state, 'W01');
    expect(selection.text).toContain('not an order confirmation');
    expect(nextReply(selection.state, 'My details').text).toBeUndefined();
    expect(nextReply(selection.state, 'MENU').state.step).toBe('menu');
  });

  it('accepts fresh text only for the selected account and number', () => {
    const now = Number(sampleText.timestamp);
    expect(readCustomerTexts(event(), config, now)).toHaveLength(1);
    for (const payload of [
      event(sampleText, 'messages', '100000003'),
      event(sampleText, 'messages', config.accountId, '100000004'),
      event(sampleText, 'smb_message_echoes'),
      event({ ...sampleText, type: 'image' }),
      event({ ...sampleText, timestamp: '1' }),
      event({ ...sampleText, from: 'invalid' }),
      {
        object: 'whatsapp_business_account',
        entry: [{ id: config.accountId, changes: [null] }],
      },
    ])
      expect(readCustomerTexts(payload, config, now)).toEqual([]);
  });

  it('is off by default and rejects a limit above the free tier', () => {
    expect(loadWhatsAppConfig({})).toBeUndefined();
    expect(() =>
      loadWhatsAppConfig({
        WA_SUPPORT_ENABLED: 'true',
        WA_SUPPORT_MONTHLY_LIMIT: '1001',
      }),
    ).toThrow('WA_SUPPORT_MONTHLY_LIMIT');
  });

  it('supports a WhatsApp username conversation without exposing a phone number', () => {
    const scoped = 'LK.1234567890';
    const inbound = { ...sampleText, from: '', from_user_id: scoped };
    expect(readCustomerTexts(event(inbound), config)[0].from).toBe(scoped);
    expect(readCustomerTexts(event({ ...inbound, from: sampleText.from }), config)[0].from).toBe(scoped);
    expect(recipientFields(scoped)).toEqual({ recipient: scoped });
    expect(recipientFields(sampleText.from)).toEqual({ to: sampleText.from });
  });

  describe('webhook request verification', () => {
    const accept = jest.fn().mockResolvedValue(undefined);
    const controller = new WhatsAppSupportController({
      config,
      accept,
    } as unknown as WhatsAppSupportService);
    const request = (raw: string) =>
      ({
        rawBody: Buffer.from(raw),
        body: JSON.parse(raw),
      }) as RawBodyRequest<Request>;

    it('returns the challenge only when the verify token matches', () => {
      expect(() => controller.verify('subscribe', 'wrong', '123456')).toThrow(
        ForbiddenException,
      );
      expect(controller.verify('subscribe', config.verifyToken, '123456')).toBe(
        '123456',
      );
    });

    it('requires a valid signature of the exact body before handling a message', async () => {
      const body = JSON.stringify(event());
      const signature = `sha256=${createHmac('sha256', config.appSecret).update(body).digest('hex')}`;
      await expect(
        controller.receive(request(`${body} `), signature),
      ).rejects.toThrow(ForbiddenException);
      await expect(
        controller.receive(request(body), undefined),
      ).rejects.toThrow(ForbiddenException);
      expect(accept).not.toHaveBeenCalled();
      await expect(controller.receive(request(body), signature)).resolves.toBe(
        'OK',
      );
      expect(accept).toHaveBeenCalledTimes(1);
      expect(accept).toHaveBeenCalledWith(event());
    });
  });

  describe('transactional reply queue', () => {
    const queue = (writes: number[]) => {
      const tx = {
        $executeRaw: jest.fn(),
        $queryRaw: jest.fn().mockResolvedValue([]),
      };
      for (const result of writes) tx.$executeRaw.mockResolvedValueOnce(result);
      const db = {
        $transaction: async (fn: (value: typeof tx) => unknown) => fn(tx),
      };
      const service = new WhatsAppSupportService(
        db as unknown as PrismaService,
      );
      Object.defineProperty(service, 'config', { value: config });
      return { tx, service };
    };

    it('does not reserve or queue a reply on redelivery', async () => {
      const { tx, service } = queue([0]);
      await service.accept(event());
      expect(tx.$executeRaw).toHaveBeenCalledTimes(1);
    });

    it('cancels pending replies and pauses without spending quota on a manual echo', async () => {
      const {tx,service} = queue([1]);
      await service.accept(echo());
      expect(tx.$executeRaw).toHaveBeenCalledTimes(3);
      expect(tx.$executeRaw.mock.calls[1][1]).toEqual([sampleText.from]);
      expect(tx.$executeRaw.mock.calls[2][2]).toBe('manual');
    });

    it.each([
      ['manual', 86399, 'Hi', false],
      ['manual', 86399, 'LANGUAGE', false],
      ['manual', 4, 'MENU', true],
      ['manual', 86400, 'Hi', true],
      ['menu', 3, 'MENU', false],
      ['menu', 3, '4', true],
      ['handoff', 120, 'hello?', false],
    ] as const)('handles %s after %s seconds: %s', async (step, seconds, body, shouldReply) => {
      const {tx,service} = queue([1,1,1,1,1,1]);
      tx.$queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([{
        step, language:'en', last_message_at: BigInt(Number(sampleText.timestamp)-seconds),
      }]);
      await service.accept(event({...sampleText,text:{body}}));
      const sends = tx.$executeRaw.mock.calls.filter(call => call[1] === sampleText.from);
      expect(sends).toHaveLength(shouldReply ? 1 : 0);
      if (!shouldReply) expect(tx.$executeRaw).toHaveBeenCalledTimes(1);
    });

    it('does not queue or change conversation state above the monthly limit', async () => {
      const { tx, service } = queue([1, 1, 0]);
      await service.accept(event());
      expect(tx.$executeRaw).toHaveBeenCalledTimes(3);
    });

    it('queues a reply to the sender, never to a fixed test recipient', async () => {
      const { tx, service } = queue([1, 1, 1, 1, 1]);
      await service.accept(event());
      expect(tx.$executeRaw).toHaveBeenLastCalledWith(
        expect.anything(),
        sampleText.from,
        expect.stringContaining('Welcome'),
        expect.any(String),
      );
    });

    it('sends a plain-text reply from the configured live sender', async () => {
      const query = jest
        .fn()
        .mockResolvedValueOnce([{ recipient: sampleText.from, reply: 'Hello' }])
        .mockResolvedValueOnce([]);
      const service = new WhatsAppSupportService({
        $queryRaw: query,
      } as unknown as PrismaService);
      Object.defineProperty(service, 'config', { value: config });
      const send = jest
        .spyOn(globalThis, 'fetch')
        .mockResolvedValue(new Response(null, { status: 200 }));
      try {
        await service.drain();
        expect(send).toHaveBeenCalledTimes(1);
        const [url, options] = send.mock.calls[0];
        expect(url).toBe('https://graph.facebook.com/v27.0/100000002/messages');
        expect(JSON.parse(String(options?.body))).toEqual({
          messaging_product: 'whatsapp',
          type: 'text',
          to: sampleText.from,
          text: { body: 'Hello' },
        });
      } finally {
        send.mockRestore();
      }
    });
  });
});
