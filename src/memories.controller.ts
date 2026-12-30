import {
  Controller,
  Get,
  Post,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Header,
  Headers,
  Query,
  Res,
  Req,
  UseInterceptors,
  UploadedFile,
  NotFoundException,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomBytes, createHash } from 'node:crypto';
import type { Request, Response } from 'express';
import { DesignAccess } from './design-studio.controller';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { PrismaService } from './prisma/prisma.service';
import { checkBucket, connect, driveConfig, store } from './memories.storage';

type Album = {
  id: string;
  storage: string;
  token: string;
  active: boolean;
  files: number;
  bytes: number;
  credential: string;
  folder: string;
};
const random = () => randomBytes(32).toString('base64url');
const hash = (s: string) => createHash('sha256').update(s).digest('base64url');
const noCache = 'private, no-store';
@Controller('design-studio/projects/:id/memories')
@UseGuards(JwtAuthGuard, DesignAccess)
export class AlbumController {
  constructor(private db: PrismaService) {}
  @Get()
  @Header('Cache-Control', noCache)
  async status(@Param('id', ParseUUIDPipe) id: string) {
    const [a] = await this.db.$queryRaw<
      Album[]
    >`SELECT id,storage,token,active,files,bytes,folder FROM "MemoryAlbum" WHERE id=${id}::uuid`;
    return a
      ? {
          ...a,
          token: a.active ? a.token : undefined,
          folder: a.storage === 'r2' ? 'memories/' + id + '/' : a.folder,
        }
      : {};
  }
  @Post(':action')
  @Header('Cache-Control', noCache)
  async manage(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('action') action: string,
    @Query('storage') storage: string,
  ) {
    if (action === 'pause') {
      await this.db
        .$executeRaw`UPDATE "MemoryAlbum" SET active=false,setup=null WHERE id=${id}::uuid`;
      return this.status(id);
    }
    if (action !== 'enable' || !['r2', 'drive'].includes(storage))
      throw new BadRequestException();
    if (storage === 'r2') await checkBucket();
    else driveConfig();
    const setup = random();
    const pending = await this.db.$transaction(async (tx) => {
      const [project] = await tx.$queryRaw<
        { destination: string }[]
      >`SELECT draft#>>'{doc,memoryStorage}' AS destination FROM "DesignProject" WHERE id=${id}::uuid AND draft#>>'{doc,kind}'='Nakathata Memories' FOR UPDATE`;
      if (project?.destination !== storage)
        throw new BadRequestException(
          'Save the destination and reopen the order.',
        );
      await tx.$executeRaw`INSERT INTO "MemoryAlbum"(id,storage,token) VALUES(${id}::uuid,${storage},${random()}) ON CONFLICT(id) DO NOTHING`;
      const [a] = await tx.$queryRaw<
        Album[]
      >`SELECT storage,folder FROM "MemoryAlbum" WHERE id=${id}::uuid`;
      if (a.storage !== storage)
        throw new BadRequestException('Album storage is locked.');
      if (storage === 'drive' && !a.folder) {
        await tx.$executeRaw`UPDATE "MemoryAlbum" SET setup=${hash(setup)},expires=now()+interval '30 minutes' WHERE id=${id}::uuid`;
        return true;
      }
      await tx.$executeRaw`UPDATE "MemoryAlbum" SET active=true WHERE id=${id}::uuid`;
      return false;
    });
    return {
      ...(await this.status(id)),
      setup: pending
        ? driveConfig().origin + '/memories/connect?key=' + setup
        : undefined,
    };
  }
}

@Controller('memories')
export class GuestController {
  constructor(private db: PrismaService) {}
  @Get('connect')
  @Header('Cache-Control', noCache)
  // Keep the POST origin for CORS without forwarding the private query string.
  @Header('Referrer-Policy', 'strict-origin')
  @Header('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self' https://accounts.google.com")
  @Header('Content-Type', 'text/html; charset=utf-8')
  confirm() {
    return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Nakathata Memories</title>
      <main style="max-width:28rem;margin:12vh auto;padding:2rem;font:18px/1.6 system-ui;color:#543429">
      <h1>Nakathata Memories</h1>
      <p>Connect your Google Drive so we can save wedding uploads in a new folder.
      These files use your Drive storage. Guests cannot browse your Drive.</p>
      <form method="post"><button style="padding:1rem;background:#803d52;color:white;border:0;border-radius:12px;font-size:1rem">Continue to Google</button></form></main>`;
  }
  @Post('connect')
  async start(@Query('key') key: string, @Res() res: Response) {
    if (typeof key !== 'string') throw new NotFoundException();
    const { client_id, redirect_uri } = driveConfig();
    const state = random(),
      verifier = random();
    const changed = await this.db
      .$executeRaw`UPDATE "MemoryAlbum" SET setup=${hash(state)} WHERE setup=${hash(key)} AND expires>now() AND folder IS NULL`;
    if (!changed)
      throw new BadRequestException(
        'Link used or expired. Ask the studio for a new one.',
      );
    res.cookie('mem_pkce', verifier, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/memories/callback',
      maxAge: 1800000,
    });
    res
      .set({ 'Cache-Control': noCache, 'Referrer-Policy': 'no-referrer' })
      .redirect(
        'https://accounts.google.com/o/oauth2/v2/auth?' +
          new URLSearchParams({
            client_id,
            redirect_uri,
            state,
            response_type: 'code',
            scope: 'https://www.googleapis.com/auth/drive.file',
            prompt: 'consent',
            access_type: 'offline',
            code_challenge: hash(verifier),
            code_challenge_method: 'S256',
          }),
      );
  }
  @Get('callback')
  @Header('Cache-Control', noCache)
  async callback(
    @Query('state') state: string,
    @Query('code') code: string,
    @Req() req: Request,
  ) {
    const verifier = req.headers.cookie?.match(
      /(?:^|;\s*)mem_pkce=([\w-]+)/,
    )?.[1];
    if (!verifier || typeof state !== 'string' || typeof code !== 'string')
      throw new BadRequestException('Drive not connected.');
    const [a] = await this.db.$queryRaw<
      Album[]
    >`SELECT id FROM "MemoryAlbum" WHERE setup=${hash(state)} AND expires>now() AND folder IS NULL`;
    if (!a) throw new BadRequestException('Link expired.');
    try {
      const { credential, folder } = await connect(a.id, code, verifier);
      const updated = await this.db
        .$executeRaw`UPDATE "MemoryAlbum" SET setup=null,credential=${credential},folder=${folder} WHERE id=${a.id}::uuid AND setup=${hash(state)} AND expires>now()`;
      if (updated)
        return 'Drive connected. Tell Nakathata Studio to activate your QR code.';
    } catch {}
    throw new BadRequestException(
      'Drive connection failed. Request a new link from the studio.',
    );
  }

  private token(header: string) {
    if (!/^Album [\w-]{43}$/.test(header || '')) throw new NotFoundException();
    return header.slice(6);
  }
  @Get()
  @Header('Cache-Control', noCache)
  async info(@Headers('authorization') header: string) {
    const [row] = await this.db.$queryRaw<
      any[]
    >`SELECT draft->>'couple' AS couple,draft->>'date' AS date,draft#>>'{doc,memoryMessage}' AS message FROM "MemoryAlbum" JOIN "DesignProject" USING(id) WHERE active AND token=${this.token(header)}`;
    if (!row) throw new NotFoundException();
    return row;
  }
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
    }),
  )
  async upload(
    @Headers('authorization') header: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const token = this.token(header);
    if (!file?.size) throw new BadRequestException('Choose a file.');
    const { fileTypeFromBuffer } = await import('file-type');
    const kind = await fileTypeFromBuffer(file.buffer).catch(() => null);
    if (!kind || !['jpg', 'png', 'webp', 'mp4'].includes(kind.ext))
      throw new BadRequestException('Use JPG, PNG, WebP or MP4.');
    const [a] = await this.db.$queryRaw<
      Album[]
    >`UPDATE "MemoryAlbum" SET bytes=bytes+${file.size}::int,files=files+1 WHERE token=${token} AND active AND bytes+${file.size}<=104857600 AND files<500 RETURNING id,storage,credential,folder`;
    if (!a)
      throw new BadRequestException(
        'Album closed or full. Contact the couple.',
      );
    try {
      await store(a, kind.mime, kind.ext, file.buffer);
    } catch {
      await this.db
        .$executeRaw`UPDATE "MemoryAlbum" SET bytes=bytes-${file.size}::int,files=files-1 WHERE id=${a.id}::uuid`;
      throw new ServiceUnavailableException(
        'Upload failed. Please try again later.',
      );
    }
    return { ok: true };
  }
}
