import { Injectable, Logger } from '@nestjs/common';
import { Cron, Interval } from '@nestjs/schedule';
import { createHmac } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { nextReply } from './whatsapp-support.flow';
import type { FlowState } from './whatsapp-support.flow';
import {
  loadWhatsAppConfig,
  readSupportEvents,
  recipientFields,
} from './whatsapp-support.protocol';
import type { CustomerText, WhatsAppConfig } from './whatsapp-support.protocol';

type Session = {
  step: FlowState['step'];
  language: FlowState['language'] | null;
  last_message_at: bigint;
};
type Dispatch = { recipient: string; reply: string };

@Injectable()
export class WhatsAppSupportService {
  private readonly logger = new Logger(WhatsAppSupportService.name);
  readonly config: WhatsAppConfig | undefined;
  private draining = false;

  constructor(private readonly prisma: PrismaService) {
    try {
      this.config = loadWhatsAppConfig(process.env);
    } catch (error) {
      this.logger.error(
        `WhatsApp support is disabled: ${(error as Error).message}`,
      );
    }
  }

  async accept(payload: unknown) {
    const config = this.config;
    if (!config) return;
    for (const message of readSupportEvents(payload, config)) {
      await this.queue(message, config);
    }
  }

  private queue(message: CustomerText, config: WhatsAppConfig) {
    const keyed = (scope: string, value: string) =>
      createHmac('sha256', config.appSecret)
        .update(`${scope}:${config.phoneNumberId}:${value}`)
        .digest('hex');
    const recipients = message.alternate ? [message.from, message.alternate] : [message.from];
    const senderKeys = recipients.map(value => keyed('sender', value)).sort();
    const senderKey = keyed('sender', message.from);
    const messageKey = keyed('message', message.id);
    return this.prisma.$transaction(async (tx) => {
      // Preserve menu state when Meta delivers two messages from one sender concurrently.
      for (const key of senderKeys)
        await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))::text`;
      const inserted = await tx.$executeRaw`
        INSERT INTO wa_support_outbox (message_key, created_at)
        VALUES (${messageKey}, clock_timestamp()) ON CONFLICT DO NOTHING`;
      if (inserted === 0) return;

      const [last] = await tx.$queryRaw<Session[]>`
        SELECT step, language, last_message_at FROM wa_support_session
        WHERE sender_key = ANY(${senderKeys}::text[]) AND updated_at >= now() - interval '7 days'
        ORDER BY last_message_at DESC, updated_at DESC LIMIT 1`;
      const save = async (state: FlowState) => {
        for (const key of senderKeys)
          await tx.$executeRaw`
            INSERT INTO wa_support_session (sender_key, step, language, last_message_at)
            VALUES (${key}, ${state.step}, ${state.language ?? null}, ${BigInt(message.timestamp)})
            ON CONFLICT (sender_key) DO UPDATE SET step = EXCLUDED.step, language = EXCLUDED.language,
              last_message_at = EXCLUDED.last_message_at, updated_at = now()`;
      };
      const cancelPending = () => tx.$executeRaw`
        UPDATE wa_support_outbox SET recipient = NULL, reply = NULL
        WHERE recipient = ANY(${recipients}::text[]) AND claimed_at IS NULL`;
      const elapsed = last ? message.timestamp - Number(last.last_message_at) : Infinity;
      if (message.manual) {
        if (last?.step === 'manual' && elapsed < 0) return;
        await cancelPending();
        await save({ step: 'manual', language: last?.language ?? undefined });
        return;
      }
      if (elapsed < 0) return;
      const active = last?.step === 'manual' && elapsed >= 86400 ? undefined : last;
      const next = nextReply(
        active
          ? { step: active.step, language: active.language ?? undefined }
          : undefined,
        message.text,
      );
      if (!next.text) return;
      // Repeated commands shouldn't flood the chat. Keep valid menu selections responsive.
      if (elapsed < 10 && next.state.step === active?.step) return;
      if (active) await cancelPending();

      const daily = await tx.$executeRaw`
        INSERT INTO wa_support_budget (period_key, attempts)
        VALUES ('day:' || to_char(now() AT TIME ZONE 'Asia/Colombo', 'YYYY-MM-DD') || ':' || ${senderKey}, 1)
        ON CONFLICT (period_key) DO UPDATE SET attempts = wa_support_budget.attempts + 1
        WHERE wa_support_budget.attempts < 20`;
      if (daily === 0) return;
      const monthly = await tx.$executeRaw`
        INSERT INTO wa_support_budget (period_key, attempts)
        VALUES ('month:' || to_char(now() AT TIME ZONE 'Asia/Colombo', 'YYYY-MM') || ':' || ${config.phoneNumberId}, 1)
        ON CONFLICT (period_key) DO UPDATE SET attempts = wa_support_budget.attempts + 1
        WHERE wa_support_budget.attempts < ${config.monthlyLimit}`;
      if (monthly === 0) return;

      await save(next.state);
      await tx.$executeRaw`
        UPDATE wa_support_outbox SET recipient = ${message.from}, reply = ${next.text}
        WHERE message_key = ${messageKey}`;
    });
  }

  @Interval(5000)
  async drain() {
    const config = this.config;
    if (!config || this.draining) return;
    this.draining = true;
    try {
      for (let i = 0; i < 12; i++) {
        // Clear recipient and text at claim. An ambiguous provider timeout is not retried:
        // Meta may already have accepted it, and we should not send duplicate replies.
        const [job] = await this.prisma.$queryRaw<Dispatch[]>`
          WITH pending AS (
            SELECT message_key, recipient, reply FROM wa_support_outbox
            WHERE recipient IS NOT NULL AND reply IS NOT NULL AND claimed_at IS NULL
              AND created_at <= now() - interval '3 seconds'
              AND created_at >= now() - interval '5 minutes'
              AND created_at >= (date_trunc('month', now() AT TIME ZONE 'Asia/Colombo') AT TIME ZONE 'Asia/Colombo')
            ORDER BY created_at, message_key LIMIT 1 FOR UPDATE SKIP LOCKED
          )
          UPDATE wa_support_outbox AS item SET recipient = NULL, reply = NULL, claimed_at = now()
          FROM pending WHERE item.message_key = pending.message_key
          RETURNING pending.recipient, pending.reply`;
        if (!job) break;
        try {
          const response = await fetch(
            `https://graph.facebook.com/${config.graphVersion}/${config.phoneNumberId}/messages`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${config.accessToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                messaging_product: 'whatsapp',
                ...recipientFields(job.recipient),
                type: 'text',
                text: { body: job.reply },
              }),
              signal: AbortSignal.timeout(8000),
            },
          );
          if (!response.ok)
            this.logger.warn(
              `WhatsApp declined an automatic reply (HTTP ${response.status}).`,
            );
          await response.body?.cancel();
        } catch {
          this.logger.warn(
            'WhatsApp delivery was not confirmed; no duplicate reply will be attempted.',
          );
        }
      }
    } catch {
      this.logger.warn(
        'WhatsApp support could not read its reply queue. Verify the bot database schema.',
      );
    } finally {
      this.draining = false;
    }
  }

  @Cron('0 */10 * * * *')
  async purge() {
    if (!this.config) return;
    try {
      await this.prisma.$executeRaw`
        UPDATE wa_support_outbox SET recipient = NULL, reply = NULL
        WHERE recipient IS NOT NULL AND created_at < now() - interval '5 minutes'`;
      await this.prisma
        .$executeRaw`DELETE FROM wa_support_outbox WHERE created_at < now() - interval '8 days'`;
      await this.prisma
        .$executeRaw`DELETE FROM wa_support_session WHERE updated_at < now() - interval '7 days'`;
      await this.prisma.$executeRaw`
        DELETE FROM wa_support_budget
        WHERE (period_key LIKE 'day:%' AND substring(period_key, 5, 10) < to_char(now() - interval '8 days', 'YYYY-MM-DD'))
           OR (period_key LIKE 'month:%' AND substring(period_key, 7, 7) < to_char(now() - interval '2 months', 'YYYY-MM'))`;
    } catch {
      this.logger.warn(
        'WhatsApp support could not clean up expired reply data.',
      );
    }
  }
}
