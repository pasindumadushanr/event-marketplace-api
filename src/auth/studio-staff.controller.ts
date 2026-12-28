import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Post,
  Request,
  ServiceUnavailableException,
  UseGuards,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { IsBoolean, IsEmail, IsIn, Matches } from 'class-validator';
import { randomInt, randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { UsersService } from '../users/users.service';
import { recordActivity } from '../admin-activity/activity';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Roles } from '../roles/decorators/roles.decorator';
import { RolesGuard } from '../roles/guards/roles.guard';

class GrantInput {
  @IsEmail() email!: string;
  @IsBoolean() design!: boolean;
  @IsBoolean() invitation!: boolean;
}
class StudioInput {
  @IsIn(['design', 'invitation']) studio!: 'design' | 'invitation';
}
class VerifyInput extends StudioInput {
  @Matches(/^[0-9]{6}$/) otp!: string;
}

@Controller('admin/studio-staff')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
export class StudioStaffController {
  constructor(private db: PrismaService) {}

  private async manager(actor: any) {
    if (actor.role.name === 'SUPER_ADMIN') return;
    const where = { userId: actor.id };
    if (
      actor.role.name !== 'ADMIN' ||
      !(await this.db.designStudioMember.findUnique({ where })) ||
      !(await this.db.invitationStudioMember.findUnique({ where }))
    )
      throw new ForbiddenException(
        'Both Studio administrator permissions are required.',
      );
  }

  @Get()
  @Header('Cache-Control', 'private, no-store')
  async list(@Request() req: any) {
    await this.manager(req.user);
    const grants = await this.db.studioGrant.findMany({
      select: {
        design: true,
        invitation: true,
        user: { select: { email: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return grants.map(({ design, invitation, user }) => ({
      email: user.email,
      design,
      invitation,
    }));
  }

  @Post()
  async save(@Request() req: any, @Body() data: GrantInput) {
    await this.manager(req.user);
    const email = data.email.toLowerCase().trim();
    return this.db.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { email },
        select: {
          id: true,
          emailVerified: true,
          status: true,
          role: { select: { name: true } },
        },
      });
      if (!user)
        throw new NotFoundException('No account found for this email.');
      const { design, invitation } = data;
      const where = { userId: user.id };
      if (design || invitation) {
        if (
          user.role.name !== 'CUSTOMER' ||
          user.status !== 'ACTIVE' ||
          !user.emailVerified
        )
          throw new ConflictException(
            'Choose an active customer with a verified email.',
          );
        await tx.studioGrant.upsert({
          where,
          create: { ...where, design, invitation },
          update: { design, invitation, version: randomUUID() },
        });
      } else {
        await tx.studioGrant.deleteMany({ where });
      }
      await recordActivity(
        tx,
        req.user,
        'STUDIO_ACCESS_CHANGED',
        'User',
        user.id,
        'Studio permissions: design=' + design + ', invitation=' + invitation,
      );
      return { email, design, invitation };
    });
  }
}

@Controller('auth/studio')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('CUSTOMER')
export class StudioOtpController {
  constructor(
    private db: PrismaService,
    private mail: EmailService,
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  private async allowed(user: any, studio: StudioInput['studio']) {
    if (user.role.name !== 'CUSTOMER' || !user.emailVerified || user.studio)
      throw new ForbiddenException();
    const grant = await this.db.studioGrant.findUnique({
      where: { userId: user.id },
    });
    if (!grant?.[studio])
      throw new ForbiddenException(
        'This account has not been granted access to this studio.',
      );
    return grant;
  }

  @Post('request')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  async request(@Request() req: any, @Body() data: StudioInput) {
    const user = req.user;
    const grant = await this.allowed(user, data.studio);
    const otp = randomInt(100000, 1000000).toString();
    const otpPurpose = 'STUDIO:' + data.studio + ':' + grant.version;
    await this.db.user.update({
      where: { id: user.id },
      data: {
        otpPurpose,
        emailVerificationOtp: otp,
        emailVerificationOtpExpiry: new Date(Date.now() + 600000),
      },
    });
    const name = data.studio === 'design' ? 'Design Studio' : 'Invitation Studio';
    if (!(await this.mail.sendMail(user.email, 'Nakathata.lk · ' + name + ' sign-in',
      `<h2>${name}</h2><p>Your sign-in code expires in 10 minutes.</p><p style="font-size:32px;letter-spacing:5px">${otp}</p><p>Do not share this code. If you did not request it, ignore this email.</p>`))) {
      await this.db.user.updateMany({
        where: { id: user.id, otpPurpose, emailVerificationOtp: otp },
        data: {
          otpPurpose: null,
          emailVerificationOtp: null,
          emailVerificationOtpExpiry: null,
        },
      });
      throw new ServiceUnavailableException(
        'Could not deliver the code. Try again later.',
      );
    }
    return { sent: true };
  }

  @Post('verify')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Header('Cache-Control', 'private, no-store')
  async verify(@Request() req: any, @Body() data: VerifyInput) {
    const user = req.user;
    const grant = await this.allowed(user, data.studio);
    await this.users.consumeOtp(
      user.id,
      'STUDIO:' + data.studio + ':' + grant.version,
      data.otp,
    );
    return {
      accessToken: this.jwt.sign(
        {
          sub: user.id,
          sv: user.sessionVersion,
          type: 'studio',
          studio: data.studio,
          grantVersion: grant.version,
        },
        { expiresIn: '1h' },
      ),
    };
  }
}
