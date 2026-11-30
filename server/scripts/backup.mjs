import { spawn } from 'node:child_process';
import { createWriteStream, mkdir, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const backupDir = path.resolve(process.env.BACKUP_DIR || path.join(serverRoot, 'backups'));
const retention = Number(process.env.BACKUP_RETENTION || 7);
const prefix = 'cityfix-';
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const filename = `${prefix}${timestamp}.sql.gz`;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl && !process.env.DB_NAME) {
  console.error('DATABASE_URL ou DB_NAME est requis pour la sauvegarde');
  process.exit(1);
}

const args = databaseUrl
  ? ['--no-owner', '--no-privileges', databaseUrl]
  : [
      `--host=${process.env.DB_HOST || 'localhost'}`,
      `--port=${process.env.DB_PORT || '5432'}`,
      `--username=${process.env.DB_USER || 'postgres'}`,
      '--no-owner',
      '--no-privileges',
      process.env.DB_NAME,
    ];

await mkdir(backupDir, { recursive: true });

const file = path.join(backupDir, filename);
const output = createWriteStream(file);
const dump = spawn('pg_dump', args, {
  env: { ...process.env, PGPASSWORD: process.env.DB_PASSWORD || '' },
});

dump.stderr.on('data', (chunk) => process.stderr.write(chunk));

const exitCodePromise = new Promise((resolve, reject) => {
  dump.on('error', reject);
  dump.on('close', resolve);
});

let exitCode;
try {
  [exitCode] = await Promise.all([exitCodePromise, pipeline(dump.stdout, createGzip(), output)]);
} catch (error) {
  console.error('Sauvegarde impossible :', error.message);
  await unlink(file).catch(() => {});
  process.exit(1);
}

if (exitCode !== 0) {
  await unlink(file).catch(() => {});
  process.exit(exitCode || 1);
}

const files = (await readdir(backupDir))
  .filter((name) => name.startsWith(prefix) && name.endsWith('.sql.gz'))
  .sort()
  .reverse();

for (const oldFile of files.slice(Math.max(retention, 1))) {
  await unlink(path.join(backupDir, oldFile));
}

console.log(`Sauvegarde créée : ${file}`);
console.log(`${files.length} sauvegarde(s) conservée(s) (maximum ${Math.max(retention, 1)})`);
