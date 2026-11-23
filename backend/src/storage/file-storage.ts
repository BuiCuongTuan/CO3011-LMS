import { randomUUID } from 'node:crypto';
import { createReadStream, mkdirSync } from 'node:fs';
import { realpath, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { diskStorage, StorageEngine } from 'multer';
import type { Response } from 'express';
import { ApiError } from '../common/api-error';

export function storageDriver(): string {
  const driver = process.env.STORAGE_DRIVER || 'local';
  if (!['local', 'supabase'].includes(driver)) throw new Error('Unsupported STORAGE_DRIVER');
  return driver;
}

export function supabaseStorageConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'lms-files';
  if (!url || !key || !/^[a-zA-Z0-9_-]+$/.test(bucket)) {
    throw new Error('Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SUPABASE_STORAGE_BUCKET');
  }
  if (new URL(url).protocol !== 'https:') throw new Error('SUPABASE_URL must use HTTPS');
  return { url, key, bucket };
}

function remoteObject(path: string) {
  const config = supabaseStorageConfig();
  const match = /^supabase:\/\/([a-zA-Z0-9_-]+)\/([a-f0-9-]+\.[a-z0-9]+)$/.exec(path);
  if (!match || match[1] !== config.bucket) throw new ApiError(404, 'NOT_FOUND', 'Tệp không tồn tại trong kho lưu trữ.');
  return { ...config, object: match[2], endpoint: `${config.url}/storage/v1/object/${config.bucket}/${match[2]}` };
}

function headers(key: string) {
  return { apikey: key, Authorization: `Bearer ${key}` };
}

export async function verifySupabaseStorage(): Promise<void> {
  if (storageDriver() !== 'supabase') return;
  const config = supabaseStorageConfig();
  const response = await fetch(`${config.url}/storage/v1/bucket/${config.bucket}`, {
    headers: headers(config.key), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Cannot access Supabase bucket (HTTP ${response.status})`);
  const bucket = await response.json() as { public?: boolean };
  if (bucket.public !== false) throw new Error('Supabase storage bucket must be private');
}

async function safeLocalPath(path: string): Promise<string> {
  const root = await realpath(resolve(process.env.UPLOAD_ROOT || process.env.UPLOAD_DIR || 'uploads'));
  const target = await realpath(resolve(path));
  const rel = relative(root, target);
  if (!rel || rel === '..' || rel.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`) || isAbsolute(rel)) {
    throw new Error('Outside upload root');
  }
  return target;
}

async function uploadToSupabase(file: Express.Multer.File, path: string): Promise<string> {
  const { bucket } = supabaseStorageConfig();
  const key = `${randomUUID()}${extname(file.originalname).toLowerCase()}`;
  const reference = `supabase://${bucket}/${key}`;
  const remote = remoteObject(reference);
  const stream = createReadStream(path);
  try {
    const response = await fetch(remote.endpoint, {
      method: 'POST',
      headers: { ...headers(remote.key), 'Content-Type': file.mimetype || 'application/octet-stream', 'x-upsert': 'false' },
      body: stream as unknown as BodyInit,
      duplex: 'half',
      signal: AbortSignal.timeout(60000),
    } as RequestInit & { duplex: string });
    if (!response.ok) throw new ApiError(502, 'STORAGE_ERROR', 'Không thể lưu file vào kho lưu trữ.');
    await response.body?.cancel();
    return reference;
  } finally {
    stream.destroy();
  }
}

/** Multer stages to disk, streams to private storage, then removes the temporary copy. */
export function createUploadStorage(): StorageEngine {
  const disk = diskStorage({
    destination: (_req, _file, cb) => {
      try {
        const dir = storageDriver() === 'supabase'
          ? resolve(tmpdir(), 'lms-uploads') : resolve(process.env.UPLOAD_DIR || 'uploads');
        mkdirSync(dir, { recursive: true });
        cb(null, dir);
      } catch (error) { cb(error as Error, ''); }
    },
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
  });
  return {
    _handleFile(req, file, cb) {
      disk._handleFile(req, file, (error, info) => {
        if (error || !info?.path) return cb(error || new Error('Upload failed'));
        if (storageDriver() === 'local') return cb(null, info);
        const stagedPath = info.path;
        void (async () => {
          try {
            const path = await uploadToSupabase(file, stagedPath);
            await unlink(stagedPath).catch(() => undefined);
            cb(null, { ...info, path });
          } catch (failure) {
            cb(failure instanceof Error ? failure : new Error('Upload failed'));
          } finally {
            await unlink(stagedPath).catch(() => undefined);
          }
        })();
      });
    },
    _removeFile(_req, file, cb) {
      void removeStoredFile(file.path).then(() => cb(null), (error: Error) => cb(error));
    },
  };
}

export async function removeStoredFile(path: string): Promise<void> {
  if (!path.startsWith('supabase://')) {
    await unlink(await safeLocalPath(path));
    return;
  }
  const remote = remoteObject(path);
  const response = await fetch(remote.endpoint, {
    method: 'DELETE', headers: headers(remote.key), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok && response.status !== 404) throw new Error('Storage delete failed');
  await response.body?.cancel();
}

/** Called only AFTER the course/submission ownership checks in the controllers. */
export async function sendStoredFile(path: string, name: string, res: Response, inline = false): Promise<void> {
  if (inline && extname(name).toLowerCase() !== '.pdf') {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Chỉ hỗ trợ xem trực tiếp file PDF.');
  }
  let stream: Readable;
  if (path.startsWith('supabase://')) {
    const remote = remoteObject(path);
    const response = await fetch(`${remote.url}/storage/v1/object/authenticated/${remote.bucket}/${remote.object}`, {
      headers: headers(remote.key), signal: AbortSignal.timeout(60000),
    });
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      throw new ApiError(response.status === 404 || response.status === 400 ? 404 : 502,
        'STORAGE_ERROR', 'Không thể tải tệp từ kho lưu trữ.');
    }
    stream = Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]);
  } else {
    try { stream = createReadStream(await safeLocalPath(path)); }
    catch { throw new ApiError(404, 'NOT_FOUND', 'Tệp không tồn tại trong kho lưu trữ.'); }
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', inline ? 'application/pdf' : 'application/octet-stream');
  res.setHeader('Content-Disposition', `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`);
  await pipeline(stream, res);
}
