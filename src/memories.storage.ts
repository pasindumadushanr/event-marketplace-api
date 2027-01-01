import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
} from '@aws-sdk/client-s3';
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  randomUUID,
} from 'node:crypto';
import { ServiceUnavailableException } from '@nestjs/common';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import type {Response} from 'express';
type Upload = Buffer | {path:string;length:number};
function source(data:Upload){return Buffer.isBuffer(data)?data:createReadStream(data.path)}

const env = process.env;
export function bucket() {
  const Bucket = env.MEM_R2_PRIVATE_BUCKET;
  const account = env.MEM_R2_ACCOUNT;
  const accessKeyId = env.MEM_R2_KEY,
    secretAccessKey = env.MEM_R2_SECRET;
  if (
    !Bucket ||
    Bucket === env.R2_BUCKET_NAME ||
    Bucket === env.R2_BUCKET ||
    !account ||
    !/^[a-f0-9]{32}$/.test(account) ||
    !accessKeyId ||
    !secretAccessKey
  )
    throw new ServiceUnavailableException(
      'Configure a separate private R2 bucket first.',
    );
  return {
    Bucket,
    client: new S3Client({
      region: 'auto',
      endpoint: 'https://' + account + '.r2.cloudflarestorage.com',
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: 'WHEN_REQUIRED',
    }),
  };
}
export async function checkBucket() {
  const { Bucket, client } = bucket();
  try {
    await client.send(new HeadBucketCommand({ Bucket }));
  } catch {
    throw new ServiceUnavailableException(
      'R2 bucket check failed. Check access.',
    );
  } finally {
    client.destroy();
  }
}
export function driveConfig() {
  const {
    MEM_GOOGLE_ID: client_id,
    MEM_GOOGLE_SECRET: client_secret,
    MEM_API_ORIGIN: origin,
    MEM_TOKEN_KEY: key,
  } = env;
  if (
    !client_id ||
    !client_secret ||
    !origin ||
    !/^https:\/\/[^/]+$/.test(origin) ||
    !key ||
    !/^[a-f0-9]{64}$/i.test(key)
  )
    throw new ServiceUnavailableException(
      'Configure Google Drive and the album encryption key first.',
    );
  return {
    client_id,
    client_secret,
    origin,
    key: Buffer.from(key, 'hex'),
    redirect_uri: origin + '/memories/callback',
  };
}
async function google(url: string, options: RequestInit) {
  const r = await fetch(url, {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(45000),
  });
  if (!r.ok) throw new Error('Drive unavailable');
  return r.json();
}
function exchange(fields: Record<string, string>) {
  const { client_id, client_secret } = driveConfig();
  return google('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id, client_secret, ...fields }),
  });
}
export async function connect(id: string, code: string, code_verifier: string) {
  const { key, redirect_uri } = driveConfig();
  const auth = await exchange({
    code,
    code_verifier,
    redirect_uri,
    grant_type: 'authorization_code',
  });
  if (!auth.refresh_token) throw new Error('No offline permission');
  const iv = randomBytes(12),
    cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(id));
  const credential = Buffer.concat([
    iv,
    cipher.update(auth.refresh_token, 'utf8'),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64');
  const folder = await google(
    'https://www.googleapis.com/drive/v3/files?fields=id',
    {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + auth.access_token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Nakathata Memories · ' + id.slice(0, 8),
        mimeType: 'application/vnd.google-apps.folder',
      }),
    },
  );
  if (!folder.id) throw new Error('Missing folder');
  return { credential, folder: folder.id };
}
export async function store(
  album: { id: string; storage: string; credential: string; folder: string },
  type: string,
  ext: string,
  data: Upload,
  label?: 'Pre-shoot' | 'Cover' | 'Guest video' | 'Guest photo' | 'Wedding wish',
) {
  const name = randomUUID() + '.' + ext;
  if (album.storage === 'r2') {
    const { Bucket, client } = bucket();
    try {
      await client.send(
        new PutObjectCommand({
          Bucket,
          Key: 'memories/' + album.id + '/' + name,
          ContentType: type,
          ContentLength:data.length,
          Body: source(data),
        }),
      );
    } finally {
      client.destroy();
    }
    return 'memories/' + album.id + '/' + name;
  }
  const auth = await driveAuth(album);
  const driveName = label ? `${label} - ${name}` : name;
  return uploadDrive(album.folder, auth.access_token, driveName, type, data);
}
type Source = {
  id: string;
  storage: string;
  credential: string;
  folder: string;
};
async function driveAuth(album: Source) {
  const raw = Buffer.from(album.credential, 'base64');
  const decipher = createDecipheriv(
    'aes-256-gcm',
    driveConfig().key,
    raw.subarray(0, 12),
  );
  decipher.setAAD(Buffer.from(album.id));
  decipher.setAuthTag(raw.subarray(-16));
  const refresh_token = Buffer.concat([
    decipher.update(raw.subarray(12, -16)),
    decipher.final(),
  ]).toString();
  return exchange({ refresh_token, grant_type: 'refresh_token' });
}
export class DriveFull extends Error {}

export async function driveFreeBytes(a: Source): Promise<number | null> {
  if (a.storage !== 'drive' || !a.folder) return null;
  try {
    const auth = await driveAuth(a);
    const { storageQuota: q } = await google(
      'https://www.googleapis.com/drive/v3/about?fields=storageQuota(limit,usage)',
      { headers: { Authorization: 'Bearer ' + auth.access_token }, signal: AbortSignal.timeout(5000) },
    );
    if (!/^\d+$/.test(q?.limit) || !/^\d+$/.test(q?.usage)) return null;
    return Math.max(0, Number(BigInt(q.limit) - BigInt(q.usage)));
  } catch {
    return null;
  }
}

// Drive, not a stale quota snapshot, decides which concurrent writes fit.
async function checkDriveWrite(response: globalThis.Response) {
  if (response.ok) return;
  const body = await response.json().catch(() => null);
  if (body?.error?.errors?.some((e: {reason:string}) => e.reason === 'storageQuotaExceeded'))
    throw new DriveFull();
  throw new Error('Drive upload failed');
}

async function uploadDrive(
  folder: string,
  token: string,
  name: string,
  type: string,
  data: Upload,
): Promise<string> {
  const session=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,size',{
    method:'POST',signal:AbortSignal.timeout(45000),
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','X-Upload-Content-Type':type,'X-Upload-Content-Length':String(data.length)},
    body:JSON.stringify({name,parents:[folder]})
  });
  await checkDriveWrite(session);
  const url=session.headers.get('location');
  if(!session.ok || !url || new URL(url).origin!=='https://www.googleapis.com') throw new Error('Drive session failed');
  const upload=await fetch(url,{
    method:'PUT',redirect:'error',signal:AbortSignal.timeout(180000),
    headers:{'Content-Type':type,'Content-Length':String(data.length)},
    body:source(data),duplex:'half'
  } as unknown as RequestInit);
  await checkDriveWrite(upload);
  const file=await upload.json();
  if (!file.id || Number(file.size) !== data.length)
    throw new Error('Incomplete file');
  return file.id;
}

export async function mediaFile(
  a: Source,
  locator: string,
  bytes: number,
  remove = false,
  output?: Response,
) {
  if (a.storage === 'r2') {
    if (!locator.startsWith('memories/' + a.id + '/'))
      throw new Error('Invalid object');
    const { Bucket, client } = bucket();
    try {
      const input = { Bucket, Key: locator };
      if (remove) {
        await client.send(new DeleteObjectCommand(input));
        return;
      }
      const r = await client.send(new GetObjectCommand(input));
      if (!r.Body || r.ContentLength !== bytes)
        throw new Error('Changed object');
      if(output){
        await pipeline(r.Body.transformToWebStream() as unknown as AsyncIterable<Uint8Array>,output);
        return;
      }
      return Buffer.from(await r.Body.transformToByteArray());
    } finally {
      client.destroy();
    }
  }
  const auth = await driveAuth(a);
  const url =
    'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(locator);
  const headers = { Authorization: 'Bearer ' + auth.access_token };
  const meta = await google(url + '?fields=parents,trashed,size', { headers });
  if (
    !meta.parents?.includes(a.folder) ||
    meta.trashed ||
    Number(meta.size) !== bytes
  )
    throw new Error('Changed file');
  if (remove) {
    await google(url, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true }),
    });
    return;
  }
  const res = await fetch(url + '?alt=media', {
    headers,
    signal: AbortSignal.timeout(180000),
  });
  if (!res.ok || Number(res.headers.get('content-length')) !== bytes)
    throw new Error('Download failed');
  if(output && res.body){
    await pipeline(res.body as unknown as AsyncIterable<Uint8Array>,output);
    return;
  }
  return Buffer.from(await res.arrayBuffer());
}
