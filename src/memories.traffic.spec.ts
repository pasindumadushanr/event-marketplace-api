import { Controller, Get, INestApplication, Res } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import type { Response } from 'express';
import request from 'supertest';
import { Subject } from 'rxjs';
import { GuestRate, guestThrottle, startSession, UploadCapacity } from './memories.traffic';

@Controller()
class Fixture {
  @Get()
  open(@Res({ passthrough: true }) res: Response) {
    startSession(res);
    return 'ok';
  }
  @Get('media')
  @GuestRate(4, 2)
  media() { return 'ok'; }
}

describe('Memories traffic on shared Wi-Fi', () => {
  let app: INestApplication;
  const original = process.env.JWT_SECRET;
  beforeAll(async () => {
    process.env.JWT_SECRET = 'isolated-test-secret';
    const mod = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }, guestThrottle])],
      controllers: [Fixture],
      providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
    }).compile();
    app = mod.createNestApplication();
    await app.init();
  });
  afterAll(async () => {
    if (original === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = original;
    await app.close();
  });
  it('separates two browsers but keeps an aggregate ceiling', async () => {
    const api = request(app.getHttpServer());
    const open = async () => (await api.get('/').expect(200)).headers['set-cookie'][0].split(';')[0];
    const a = await open(), b = await open();
    const read = (id: string) => api.get('/media').set('Cookie', id);
    await read(a).expect(200);
    await read(a).expect(200);
    await read(a).expect(429).expect('Retry-After-guest', /\d+/);
    await read(b).expect(200);
    await read(b).expect(429).expect('Retry-After', /\d+/);
    await api.get('/').set('Cookie', a).expect(200).expect(res => {
      expect(res.headers['set-cookie']).toBeUndefined();
    });
    await api.get('/').set('Cookie', a + 'x').expect(200).expect('Set-Cookie', /HttpOnly/);
  });
  it('rejects overflow before handling files and releases slots on errors', () => {
    const cap = new UploadCapacity();
    const ctx: any = { switchToHttp: () => ({ getResponse: () => ({ setHeader: jest.fn() }) }) };
    const tasks = Array.from({ length: 8 }, () => new Subject<void>());
    tasks.forEach(t => cap.intercept(ctx, { handle: () => t }).subscribe({ error: () => {} }));
    const handle = jest.fn(() => new Subject<void>());
    expect(() => cap.intercept(ctx, { handle })).toThrow('Upload slots busy');
    expect(handle).not.toHaveBeenCalled();
    tasks[0].error(new Error('cancelled'));
    cap.intercept(ctx, { handle }).subscribe().unsubscribe();
    tasks.forEach(t => t.complete());
  });
});
