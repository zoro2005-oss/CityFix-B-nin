import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const IMAGE_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'images');
const AUDIO_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'audio');

const MIME_EXTENSION_MAP = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
};

export async function initializeStorage() {
  await fs.mkdir(IMAGE_UPLOADS_DIR, { recursive: true });
  await fs.mkdir(AUDIO_UPLOADS_DIR, { recursive: true });
  console.log('[storage] Upload directories ready:', IMAGE_UPLOADS_DIR, AUDIO_UPLOADS_DIR);
}

function getUploadDirectory(mimeType) {
  if (mimeType?.startsWith('image/')) {
    return {
      absoluteDir: IMAGE_UPLOADS_DIR,
      relativeDir: 'uploads/images',
    };
  }

  if (mimeType?.startsWith('audio/')) {
    return {
      absoluteDir: AUDIO_UPLOADS_DIR,
      relativeDir: 'uploads/audio',
    };
  }

  throw new Error(`Unsupported file type: ${mimeType || 'unknown'}`);
}

function getExtension(file) {
  const originalExtension = path.extname(file.originalname || '')
    .replace('.', '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (originalExtension) {
    return originalExtension;
  }

  const mappedExtension = MIME_EXTENSION_MAP[file.mimetype];
  if (mappedExtension) {
    return mappedExtension;
  }

  const mimeExtension = (file.mimetype || '')
    .split('/')[1]
    ?.split(';')[0]
    ?.split('+')[0]
    ?.replace(/[^a-z0-9]/gi, '')
    ?.toLowerCase();

  return mimeExtension || 'bin';
}

async function findExistingFileName(directory, hash) {
  const fileNames = await fs.readdir(directory);
  return fileNames.find((fileName) => fileName.startsWith(`${hash}.`)) || null;
}

export async function saveFile(file) {
  if (!file?.buffer) {
    throw new Error('Invalid Multer file payload');
  }

  await initializeStorage();

  const hash = crypto.createHash('md5').update(file.buffer).digest('hex');
  const { absoluteDir, relativeDir } = getUploadDirectory(file.mimetype);

  const existingFileName = await findExistingFileName(absoluteDir, hash);
  if (existingFileName) {
    const existingRelativePath = path.posix.join(relativeDir, existingFileName);
    console.log(`[storage] Duplicate file detected for hash ${hash}: ${existingRelativePath}`);
    return existingRelativePath;
  }

  const extension = getExtension(file);
  const fileName = `${hash}.${extension}`;
  const absolutePath = path.join(absoluteDir, fileName);
  const relativePath = path.posix.join(relativeDir, fileName);

  await fs.writeFile(absolutePath, file.buffer);
  console.log(`[storage] Saved new file ${relativePath} (${file.mimetype})`);

  return relativePath;
}
