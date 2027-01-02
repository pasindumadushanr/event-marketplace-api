import 'dotenv/config';
import type { Request } from 'express';
import { isDriveConsentPost } from './frontend-url';
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import * as dns from 'dns';
import { ApiErrorFilter } from './common/api-error.filter';

async function bootstrap() {
  dns.setDefaultResultOrder('ipv4first');

  if (!process.env.JWT_SECRET) {
    console.error(
      '❌ FATAL: JWT_SECRET environment variable is not set. Server cannot start.',
    );
    process.exit(1);
  }

  const app = await NestFactory.create(AppModule, { rawBody: true });
  // Only the Lightsail host gateway; nginx overwrites X-Forwarded-For.
  // Never trust arbitrary chains or change the Render fallback.
  if (process.env.MEM_API_ORIGIN?.replace(/\/$/, '') === 'https://api.nakathata.lk')
    app.getHttpAdapter().getInstance().set('trust proxy', '172.17.0.1/32');
  app.enableShutdownHooks();
  app.useGlobalFilters(new ApiErrorFilter());
  if (
    process.env.NODE_ENV === 'production' &&
    !['smtp', 'resend'].includes(process.env.SMTP_PROVIDER || '')
  )
    console.warn(
      'EMAIL_NOT_CONFIGURED: Set SMTP_PROVIDER and the provider credentials in Render. Mock email cannot deliver verification codes.',
    );

  // 1. HTTP Security Headers
  app.use(helmet({ crossOriginResourcePolicy: false }));

  // 2. Strict Production CORS Protection
  const allowedOrigins = [
    'https://nakathata.lk',
    'https://www.nakathata.lk',
    // Keep the existing deployment working during the domain cutover.
    'https://luxeevents.fun',
    'https://www.luxeevents.fun',
    'http://localhost:3000',
    'https://event-marketplace-api.onrender.com',
    process.env.FRONTEND_URL,
  ].filter(Boolean) as string[];

  app.enableCors((req: Request, done) => done(null, {
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isDriveConsentPost(req.method, req.path, origin, process.env.MEM_API_ORIGIN) ||
        process.env.NODE_ENV !== 'production'
      ) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
    exposedHeaders: ['Retry-After', 'Retry-After-guest'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Recaptcha-Token'],
  }));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // 3. Hide Swagger documentation in production
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Nakathata.lk API')
      .setDescription('The Nakathata.lk API description')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, documentFactory);
  }

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
