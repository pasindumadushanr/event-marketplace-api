import { applyDecorators, CallHandler, ExecutionContext, HttpException, Injectable, NestInterceptor, SetMetadata } from '@nestjs/common';
import { Throttle, ThrottlerOptions } from '@nestjs/throttler';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { finalize } from 'rxjs';

// A short-lived fairness token only. Never grants access to an album.
const cookie = 'mem_guest';
const lifetime = 12 * 60 * 60 * 1000;
const guestRoute = Symbol('guest-rate');
function sign(value: string) {
  return createHmac('sha256', process.env.JWT_SECRET!)
    .update('memories/traffic/v1:' + value).digest('base64url');
}

export function session(req: Request) {
  const token = req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(cookie + '='))?.slice(cookie.length + 1);
  const parts = /^([a-f0-9-]{36})\.(\d{13})\.([\w-]{43})$/.exec(token ?? '');
  if (!parts || Number(parts[2]) <= Date.now()) return;
  const expected = sign(parts[1] + '.' + parts[2]);
  if (timingSafeEqual(Buffer.from(expected), Buffer.from(parts[3]))) return parts[1];
}

export function startSession(res: Response) {
  if (session(res.req)) return;
  const value = randomUUID() + '.' + (Date.now() + lifetime);
  res.cookie(cookie, value + '.' + sign(value), {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/memories', maxAge: lifetime,
  });
}

// The ordinary IP guard runs first, including for browsers that clear cookies.
export const guestThrottle: ThrottlerOptions = {
  name: 'guest', ttl: 60000, limit: 30,
  skipIf: ctx => !Reflect.getMetadata(guestRoute, ctx.getHandler()),
  getTracker: req => session(req as Request) ?? 'fallback:' + req.ip,
};

export function GuestRate(network: number, browser: number) {
  return applyDecorators(SetMetadata(guestRoute, true), Throttle({
    default: { limit: network, ttl: 60000 },
    guest: { limit: browser, ttl: 60000 },
  }));
}

// One API process on Lightsail. Reject before Multer writes to disk, not
// after storage has accepted the file. Never queue request bodies in RAM.
@Injectable()
export class UploadCapacity implements NestInterceptor {
  private active = 0;
  intercept(ctx: ExecutionContext, next: CallHandler) {
    if (this.active >= 8) {
      ctx.switchToHttp().getResponse<Response>().setHeader('Retry-After', '4');
      throw new HttpException('Upload slots busy', 429);
    }
    this.active++;
    return next.handle().pipe(finalize(() => { this.active--; }));
  }
}
