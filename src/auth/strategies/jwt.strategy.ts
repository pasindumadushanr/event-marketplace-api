import type { Request } from 'express';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';
import { assertSession } from '../session';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private usersService: UsersService) {
    super({
      passReqToCallback: true,
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET!,
    });
  }

  async validate(req: Request, payload: any) {
    if (typeof payload?.sub !== 'string') throw new UnauthorizedException();
    const user = await this.usersService.findSessionById(payload.sub);
    if (payload.type === 'studio') {
      assertSession(payload, user, 'studio');
      if (user!.role.name !== 'CUSTOMER' || !user!.emailVerified ||
          !['design', 'invitation'].includes(payload.studio) ||
          !req.path.startsWith('/' + payload.studio + '-studio/') ||
          typeof payload.grantVersion !== 'string') throw new UnauthorizedException();
      return { ...user, roleName: 'CUSTOMER', studio: payload.studio, grantVersion: payload.grantVersion };
    }
    assertSession(payload, user);
    return { ...user, roleName: user!.role.name };
  }
}
