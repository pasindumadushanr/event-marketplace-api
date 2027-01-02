import {
  BadRequestException,
  Body,
  Controller,
  Injectable,
  ExecutionContext,
  UseGuards,
  ForbiddenException,
  Get,
  Header,
  Headers,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  ServiceUnavailableException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Throttle } from '@nestjs/throttler';
import { GuestRate, startSession, UploadCapacity } from './memories.traffic';
import * as bcrypt from 'bcrypt';
import type { Response } from 'express';
import { PrismaService } from './prisma/prisma.service';
import { DriveFull, driveFreeBytes, mediaFile, store } from './memories.storage';
import {
  configure,
  acceptsSize,
  videoMB,
  defaults,
  open,
  packages,
  visible,
  type Role,
  type Options,
} from './memories.policy';

type Context = {
  manager: string | null;
  token: string;
  id: string;
  storage: string;
  folder: string;
  credential: string;
  active: boolean;
  settings: Options;
  revision: number;
  pin: string | null;
  files: number;
  bytes: number;
  couple: string;
  date: string;
  message: string;
  role: Role;
};
type Item = {
  id: string;
  mime: string;
  status: string;
  author: string;
  favorite: boolean;
  wish: string;
  bytes: number;
  locator: string;
};
const noCache = 'private, no-store';

// Only R2 needs an atomic byte counter to reserve its package allowance.
// PostgreSQL SUM(integer) is bigint. Count indexed Drive files on dashboard reads only.
export async function albumBytes(db: PrismaService, a: Pick<Context, 'storage' | 'bytes' | 'id'>) {
  if (a.storage !== 'drive') return Number(a.bytes);
  const [row] = await db.$queryRaw<{bytes: bigint}[]>`
    SELECT COALESCE(SUM(bytes),0) AS bytes FROM "MemoryItem"
    WHERE album=${a.id}::uuid AND status!='removed'`;
  return Number(row.bytes);
}

export async function settings(
  db: PrismaService,
  id: string,
  body: any,
  staff: boolean,
  manager?: string,
) {
  const [a] = await db.$queryRaw<
    Context[]
  >`SELECT settings,revision,pin FROM "MemoryAlbum" WHERE id=${id}::uuid AND (${staff} OR manager=${manager ?? ''})`;
  if (!a || a.revision !== body?.revision)
    throw new BadRequestException('Settings changed. Refresh before saving.');
  const next = configure({ ...defaults, ...a.settings }, body.options, staff);
  let pin = a.pin;
  if (body.pin !== undefined) {
    if (typeof body.pin !== 'string' || (body.pin && !/^\d{6}$/.test(body.pin)))
      throw new BadRequestException('Use six digits for the gallery PIN.');
    pin = body.pin ? await bcrypt.hash(body.pin, 10) : null;
  }
  const changed =
    await db.$executeRaw`UPDATE "MemoryAlbum" SET settings=${JSON.stringify(next)}::jsonb,pin=${pin},revision=revision+1,screen=CASE WHEN ${next.slideshow} THEN screen ELSE NULL END WHERE id=${id}::uuid AND revision=${a.revision} AND (${staff} OR manager=${manager ?? ''})`;
  if (!changed) throw new BadRequestException('Refresh before saving.');
  return { ok: true };
}
function digest(header: string) {
  return createHash('sha256').update(header.split(' ')[1]).digest('base64url');
}
// Check the album token before Multer writes large request bodies to disk.
@Injectable()
class UploadAccess {
  constructor(private db: PrismaService) {}
  async canActivate(ctx: ExecutionContext) {
    const header = ctx.switchToHttp().getRequest().headers.authorization;
    const match = /^(Album|Manager) ([\w-]{43})(?: \d{6})?$/.exec(header || '');
    if (!match) throw new NotFoundException();
    const manager = match[1] === 'Manager';
    const [album] = await this.db.$queryRaw<{settings:Options}[]>`
      SELECT settings FROM "MemoryAlbum" WHERE active AND
      (${manager} AND manager=${manager ? digest(header) : ''} OR
       NOT ${manager} AND token=${match[2]})`;
    if(!album) throw new NotFoundException('Album is closed.');
    if(!manager && (!open(album.settings) || album.settings.paused))
      throw new ForbiddenException('Uploads paused.');
    return true;
  }
}
@Controller('memories')
export class GalleryController {
  constructor(private db: PrismaService) {}
  private async context(header: string, gallery = false) {
    const match = /^(Album|Manager|Screen) ([\w-]{43})(?: (\d{6}))?$/.exec(
      header || '',
    );
    if (!match) throw new NotFoundException();
    const role = match[1] as Role;
    const key = role === 'Album' ? match[2] : digest(header);
    const [a] = await this.db.$queryRaw<
      Context[]
    >`SELECT a.*,draft->>'couple' AS couple,draft->>'date' AS date,draft#>>'{doc,memoryMessage}' AS message FROM "MemoryAlbum" a JOIN "DesignProject" USING(id)
  WHERE (${role}='Album' AND token=${key}) OR (${role}='Manager' AND manager=${key}) OR (${role}='Screen' AND screen=${key})`;
    if (!a) throw new NotFoundException();
    a.role = role;
    a.settings = { ...defaults, ...a.settings };
    if (role !== 'Manager' && (!a.active || !open(a.settings)))
      throw new NotFoundException('Album is closed.');
    if (
      role === 'Screen' &&
      (!a.settings.slideshow || a.settings.privacy === 'private')
    )
      throw new NotFoundException();
    if (
      gallery &&
      role === 'Album' &&
      (a.settings.privacy === 'private' ||
        (a.pin && (!match[3] || !(await bcrypt.compare(match[3], a.pin)))))
    )
      throw new ForbiddenException('Gallery locked. Check the PIN.');
    return a;
  }
  @Get()
  @Throttle({ default: { limit: 600, ttl: 60000 } })
  @Header('Cache-Control', noCache)
  async info(@Headers('authorization') h: string, @Res({ passthrough: true }) res?: Response) {
    const ctx = await this.context(h);
    if (res) startSession(res);
    const {
      role,
      couple,
      date,
      message,
      settings: s,
      files,
      active,
      pin,
    } = ctx;
    const { story, storyLive, ...other } = s;
    return {
      role,
      couple,
      date,
      message,
      story: role === 'Album' && storyLive ? story : [],
      options: { ...other, cover: role === 'Screen' ? '' : s.cover },
      limits: ctx.storage === 'drive'
        ? { ...packages[s.plan], mb: null, items: null }
        : packages[s.plan],
      locked: !!pin,
      ...(role === 'Manager' && {
        files,
        bytes: await albumBytes(this.db, ctx),
        driveFreeBytes: await driveFreeBytes(ctx),
        active,
        revision: ctx.revision,
        guest: ctx.token,
      }),
    };
  }
  @Post('settings')
  async update(@Headers('authorization') h: string, @Body() body: any) {
    const a = await this.context(h);
    if (a.role !== 'Manager') throw new ForbiddenException();
    return settings(this.db, a.id, body, false, digest(h));
  }
  @Get('gallery')
  @GuestRate(1200, 100)
  @Header('Cache-Control', noCache)
  async list(@Headers('authorization') h: string) {
    const a = await this.context(h, true);
    const items = await this.db.$queryRaw<
      Item[]
    >`SELECT id,mime,status,author,wish,favorite,bytes FROM "MemoryItem" WHERE album=${a.id}::uuid AND status!='removed' ORDER BY created DESC`;
    return items
      .filter((item) => !a.settings.story.includes(item.id) && visible(a.settings, a.role, item))
      .map(({ status, favorite, ...rest }) =>
        a.role === 'Manager' ? { ...rest, status, favorite } : rest,
      );
  }

  @Get('file/:id')
  @GuestRate(6000, 300)
  async file(
    @Headers('authorization') h: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query('mode') mode: string,
    @Res() res: Response,
  ) {
    const a = await this.context(h, mode !== 'cover' && mode !== 'story');
    const [item] = await this.db.$queryRaw<
      Item[]
    >`SELECT * FROM "MemoryItem" WHERE album=${a.id}::uuid AND id=${id}::uuid`;
    if (
      !item?.locator ||
      item.mime === 'text/plain' ||
      item.status === 'removed' ||
      (mode === 'story'
        ? a.role !== 'Album' || !a.settings.storyLive || !a.settings.story.includes(id) ||
          item.status !== 'hidden' || !item.mime.startsWith('image/')
        : a.settings.story.includes(id) || (mode === 'cover'
        ? a.settings.cover !== id ||
          item.status !== 'approved' ||
          !item.mime.startsWith('image/') ||
          a.role === 'Screen'
        : !visible(a.settings, a.role, item)))
    )
      throw new NotFoundException();
    if (
      mode === 'download' &&
      a.role !== 'Manager' &&
      (!a.settings.downloads || a.role === 'Screen')
    )
      throw new ForbiddenException();
    try {
      res.set({
          'Cache-Control': noCache,
          'Content-Type': item.mime,
          'Content-Disposition': mode === 'download' ? 'attachment' : 'inline',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; sandbox",
        });
      await mediaFile(a,item.locator,item.bytes,false,res);
    } catch {
      if(res.headersSent){ res.destroy(); return; }
      res.removeHeader('Content-Disposition');
      res.removeHeader('Content-Type');
      throw new ServiceUnavailableException('File unavailable.');
    }
  }
  @Post('item/:id/:action')
  async edit(
    @Headers('authorization') h: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('action') action: string,
  ) {
    const a = await this.context(h);
    if (a.role !== 'Manager') throw new ForbiddenException();
    const item = await this.db.$transaction(async (tx) => {
      const [valid] = await tx.$queryRaw<
        { id: string }[]
      >`SELECT id FROM "MemoryAlbum" WHERE id=${a.id}::uuid AND manager=${digest(h)} FOR UPDATE`;
      if (!valid) throw new ForbiddenException();
      const [i] = await tx.$queryRaw<
        Item[]
      >`SELECT * FROM "MemoryItem" WHERE album=${a.id}::uuid AND id=${id}::uuid AND status!='removed'`;
      if (!i || a.settings.story.includes(id)) throw new NotFoundException();
      if (action === 'cover' || action === 'uncover') {
        if (
          action === 'cover' &&
          (!i.mime.startsWith('image/') || i.status !== 'approved')
        )
          throw new BadRequestException('Approve a photo first.');
        await tx.$executeRaw`UPDATE "MemoryAlbum" SET settings=settings||${JSON.stringify({ cover: action === 'cover' ? id : '' })}::jsonb,revision=revision+1 WHERE id=${a.id}::uuid`;
      } else if (action === 'favorite') {
        await tx.$executeRaw`UPDATE "MemoryItem" SET favorite=NOT favorite WHERE id=${id}::uuid`;
      } else if (['approved', 'hidden', 'removed'].includes(action)) {
        await tx.$executeRaw`UPDATE "MemoryItem" SET status=${action} WHERE id=${id}::uuid`;
        if (action !== 'approved')
          await tx.$executeRaw`UPDATE "MemoryAlbum" SET settings=settings-'cover',revision=revision+1 WHERE id=${a.id}::uuid AND settings->>'cover'=${id}`;
      } else throw new BadRequestException();
      return i;
    });
    if (action === 'removed') {
      try {
        if (item.locator) await mediaFile(a, item.locator, item.bytes, true);
        await this.db.$transaction(async (tx) => {
          await tx.$executeRaw`UPDATE "MemoryItem" SET author='',wish='',locator=null WHERE id=${id}::uuid`;
          await tx.$executeRaw`UPDATE "MemoryAlbum" SET files=files-1,bytes=bytes-${a.storage === 'drive' ? 0 : item.bytes}::int WHERE id=${a.id}::uuid`;
        });
      } catch {
        throw new ServiceUnavailableException(
          'Removed from gallery. Studio must check storage cleanup.',
        );
      }
    }
    return { ok: true };
  }
  @Post('wish')
  @GuestRate(300, 5)
  async wish(@Headers('authorization') h: string, @Body() body: any) {
    const a = await this.context(h);
    if (
      !a.settings.wishes ||
      typeof body?.wish !== 'string' ||
      !body.wish.trim() ||
      body.wish.length > 500
    )
      throw new BadRequestException('Check wish.');
    return add(this.db, a, body.name, body.wish.trim());
  }
  @Post()
  @GuestRate(600, 30)
  @UseGuards(UploadAccess)
  @UseInterceptors(
    UploadCapacity,
    FileInterceptor('file', {
      dest: mkdtempSync(join(tmpdir(),'nakathata-media-')),
      limits: { fileSize: videoMB * 1048576 + 1, files: 1, fields: 1, fieldSize: 512 },
    }),
  )
  async upload(
    @Headers('authorization') h: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('name') name: string,
  ) {
    if(!file?.path) throw new BadRequestException('Choose a file.');
    try {
      const a=await this.context(h);
      if(a.role==='Manager'){
        if(!acceptsSize(file.size,false))throw new BadRequestException('Check file size.');
        file.buffer=await readFile(file.path);
        return await saveCover(this.db,a,file);
      }
      const {fileTypeFromFile}=await import('file-type');
      const kind=await fileTypeFromFile(file.path).catch(()=>null);
      const video=kind?.ext==='mp4'||kind?.ext==='mov';
      if(!kind || !(video ? a.settings.videos : a.settings.photos && ['jpg','png','webp'].includes(kind.ext)))
        throw new BadRequestException('File type not enabled.');
      if(!acceptsSize(file.size,video,a.settings.plan)) throw new BadRequestException('Check file size.');
      return await add(this.db,a,name,'',{type:kind.mime,ext:kind.ext,data:{path:file.path,length:file.size}});
    }finally{
      await unlink(file.path).catch(()=>undefined);
    }
  }
}

export async function studioCover(
  db: PrismaService,
  id: string,
  revision: string,
  file: Express.Multer.File,
  story = false,
) {
  const [a] = await db.$queryRaw<
    Context[]
  >`SELECT id, storage, folder, credential, active, settings, revision, manager FROM "MemoryAlbum" WHERE id=${id}::uuid`;
  if (!a?.active || String(a.revision) !== revision)
    throw new BadRequestException(
      'Activate the QR or refresh the order first.',
    );
  a.settings = { ...defaults, ...a.settings };
  if(story && (a.settings.storyLive || a.settings.story.length >= 15))
    throw new BadRequestException('Hide the story first. Maximum 15 photos.');
  return saveCover(db, a, file, story);
}

async function saveCover(
  db: PrismaService,
  a: Context,
  file: Express.Multer.File,
  story = false,
) {
  if (!file?.size || !acceptsSize(file.size,false))
    throw new BadRequestException('Choose a photo up to 15 MB.');
  const { fileTypeFromBuffer } = await import('file-type');
  const kind = await fileTypeFromBuffer(file.buffer).catch(() => null);
  if (!kind || !['jpg', 'png', 'webp'].includes(kind.ext))
    throw new BadRequestException('Choose a JPG, PNG or WebP.');
  return add(
    db,
    a,
    '',
    '',
    { type: kind.mime, ext: kind.ext, data: file.buffer },
    story ? 'story' : true,
  );
}

async function add(
  db: PrismaService,
  a: Context,
  name: unknown,
  wish: string,
  file?: { type: string; ext: string; data: Buffer | {path:string;length:number} },
  cover: boolean | 'story' = false,
) {
  if (!cover && (a.role !== 'Album' || a.settings.paused))
    throw new ForbiddenException('Uploads paused.');
  const author =
    a.settings.names === 'anonymous' || typeof name !== 'string'
      ? ''
      : name.trim();
  if (
    author.length > 60 ||
    (!cover && !author && a.settings.names === 'required')
  )
    throw new BadRequestException('Check guest name.');
  // Keep the inline wish for the gallery; archive a readable copy for Drive owners.
  const archive = !file && wish && a.storage === 'drive'
    ? Buffer.from(`Wedding wish\nFrom: ${author || 'Guest'}\n\n${wish}\n`, 'utf8')
    : undefined;
  const size = file?.data.length ?? archive?.length ?? 0,
    limits = packages[a.settings.plan];
  const reservation = a.storage === 'drive' ? 0 : size;
  const reserved =
    await db.$executeRaw`UPDATE "MemoryAlbum" SET bytes=bytes+${reservation}::int,files=files+1
      WHERE id=${a.id}::uuid AND active AND revision=${a.revision}
      AND (storage='drive' OR (bytes+${reservation}::int<=${limits.mb * 1048576} AND files<${limits.items}))`;
  if (!reserved)
    throw new BadRequestException(
      'Album changed, closed or full. Refresh or contact the couple.',
    );
  let locator: string | null = null;
  try {
    if (file) {
      const label = cover === 'story' ? 'Pre-shoot' : cover ? 'Cover'
        : file.type.startsWith('video/') ? 'Guest video' : 'Guest photo';
      locator = await store(a, file.type, file.ext, file.data, label);
    } else if (archive) {
      locator = await store(a, 'text/plain', 'txt', archive, 'Wedding wish');
    }
    const status = cover === 'story' ? 'hidden' : cover
      ? 'approved'
      : a.settings.privacy === 'shared'
        ? 'shared'
        : 'pending';
    const id = randomUUID();
    await db.$transaction(async (tx) => {
      if (cover) {
        const updated =
          await tx.$executeRaw`UPDATE "MemoryAlbum" SET settings=settings||${JSON.stringify(cover === 'story' ? { story:[...a.settings.story,id] } : {cover:id})}::jsonb,revision=revision+1 WHERE id=${a.id}::uuid AND active AND revision=${a.revision} AND manager IS NOT DISTINCT FROM ${a.manager}`;
        if (!updated) throw new Error('Refresh album');
      }
      await tx.$executeRaw`INSERT INTO "MemoryItem"(id,album,locator,mime,bytes,author,wish,status) VALUES(${id}::uuid,${a.id}::uuid,${locator},${file?.type ?? 'text/plain'},${size},${author},${wish},${status})`;
    });
  } catch (error) {
    if (locator) await mediaFile(a, locator, size, true).catch(() => undefined);
    await db.$executeRaw`UPDATE "MemoryAlbum" SET bytes=bytes-${reservation}::int,files=files-1 WHERE id=${a.id}::uuid`;
    if (error instanceof DriveFull) throw new BadRequestException('Not enough album space.');
    throw new ServiceUnavailableException('Upload failed. Please retry.');
  }
  return { ok: true };
}
