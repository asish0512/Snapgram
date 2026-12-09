import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';

export const UPLOADS_DIR = path.resolve(fileURLToPath(new URL('../../..', import.meta.url)), env.UPLOADS_DIR);
const POST_SIZE = { width: 1440, height: 1440, fit: 'inside', withoutEnlargement: true };
const AVATAR_SIZE = { width: 320, height: 320, fit: 'cover' }; // cropped to a square
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);

const invalidImage = () => new AppError(400, 'Only JPEG, PNG and WebP images are supported');

// Re-encodes an upload as WebP. This proves the file really is an image, and drops
// its metadata, which on phone photos often includes the GPS location.
async function processImage(buffer, size) {
  let format;
  try {
    ({ format } = await sharp(buffer).metadata());
  } catch {
    throw invalidImage();
  }
  if (!ALLOWED_FORMATS.has(format)) throw invalidImage();

  try {
    return await sharp(buffer)
      .rotate() // apply the camera's orientation before that metadata is dropped
      .resize(size)
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new AppError(400, 'One of the images is damaged or too large to process');
  }
}

// Stores images and returns [{ url, width, height }] in the same order.
// Files go to local disk for now; only this module needs to change to use S3 or similar.
export async function saveImages(buffers, size = POST_SIZE) {
  // One at a time: decoding several large photos at once uses a lot of memory.
  const processed = [];
  for (const buffer of buffers) processed.push(await processImage(buffer, size));

  await mkdir(UPLOADS_DIR, { recursive: true });
  const images = processed.map(({ data, info }) => ({
    data,
    url: `/uploads/${randomUUID()}.webp`,
    width: info.width,
    height: info.height,
  }));
  const results = await Promise.allSettled(images.map(({ url, data }) => writeFile(filePath(url), data)));
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) {
    await removeImages(images.map((image) => image.url));
    throw failed.reason;
  }
  return images.map(({ url, width, height }) => ({ url, width, height }));
}

export async function saveAvatar(buffer) {
  const [{ url }] = await saveImages([buffer], AVATAR_SIZE);
  return url;
}

export async function removeImages(urls) {
  await Promise.allSettled(urls.map((url) => rm(filePath(url), { force: true })));
}

function filePath(url) {
  return path.join(UPLOADS_DIR, path.basename(url));
}
