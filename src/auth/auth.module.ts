import { StudioStaffController, StudioOtpController } from './studio-staff.controller';
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { RolesModule } from '../roles/roles.module';
import { EmailModule } from '../email/email.module';
import { RecaptchaModule } from '../recaptcha/recaptcha.module';
import { GoogleLoginGuard } from './guards/google-login.guard';

@Module({
  imports: [
    RecaptchaModule,
    UsersModule,
    RolesModule,
    EmailModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController, StudioStaffController, StudioOtpController],
  providers: [AuthService, JwtStrategy, GoogleStrategy, GoogleLoginGuard],
  exports: [AuthService],
})
export class AuthModule {}
