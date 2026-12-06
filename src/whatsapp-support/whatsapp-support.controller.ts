import {
  Controller,
  ForbiddenException,
  Get,
  Header,
  Headers,
  HttpCode,
  NotFoundException,
  Post,
  Query,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { WhatsAppSupportService } from './whatsapp-support.service';
import {
  safeMatch,
  verifyWhatsAppSignature,
} from './whatsapp-support.protocol';

@SkipThrottle()
@Controller('whatsapp/webhook')
export class WhatsAppSupportController {
  constructor(private readonly support: WhatsAppSupportService) {}

  @Get()
  @Header('Content-Type', 'text/plain; charset=utf-8')
  verify(
    @Query('hub.mode') mode: unknown,
    @Query('hub.verify_token') token: unknown,
    @Query('hub.challenge') challenge: unknown,
  ) {
    const config = this.support.config;
    if (!config) throw new NotFoundException();
    if (
      mode !== 'subscribe' ||
      !safeMatch(token, config.verifyToken) ||
      typeof challenge !== 'string' ||
      !/^\d{1,64}$/.test(challenge)
    ) {
      throw new ForbiddenException();
    }
    return challenge;
  }

  @Post()
  @HttpCode(200)
  async receive(
    @Req() request: RawBodyRequest<Request>,
    @Headers('x-hub-signature-256') signature: unknown,
  ) {
    const config = this.support.config;
    if (!config) throw new NotFoundException();
    if (!verifyWhatsAppSignature(request.rawBody, signature, config.appSecret))
      throw new ForbiddenException();
    try {
      await this.support.accept(request.body);
    } catch {
      // Do not log the request body, token or the customer's phone number.
      throw new ServiceUnavailableException(
        'WhatsApp message could not be queued',
      );
    }
    return 'OK';
  }
}
