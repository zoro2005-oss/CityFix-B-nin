import pg from 'pg';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const useSsl = process.env.PGSSLMODE === 'require' || process.env.DATABASE_URL?.includes('sslmode=require');
const ssl = useSsl ? { rejectUnauthorized: false } : undefined;
const max = Number(process.env.DB_POOL_MAX || 10);

const config = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL, ssl, max }
  : {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'cityfix_benin',
      port: Number(process.env.DB_PORT || 5432),
      ssl,
      max,
    };

const pgPool = new pg.Pool(config);

export const pool = {
  query: (sql, params) => runQuery(pgPool, sql, params),
  execute: (sql, params) => runExecute(pgPool, sql, params),
  connect: () => pgPool.connect(),
  end: () => pgPool.end(),
};

function normalizeRows(rows) {
  return rows.map((row) => {
    const normalized = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[key] = key === 'count' && value !== null ? Number(value) : value;
    }
    return normalized;
  });
}

function toPostgres(sql, params) {
  let translated = '';
  let index = 0;
  let placeholders = 0;
  let quote = null;

  while (index < sql.length) {
    const char = sql[index];

    if (quote) {
      translated += char;
      if (char === quote) {
        if (sql[index + 1] === quote) {
          translated += sql[index + 1];
          index += 2;
          continue;
        }
        quote = null;
      }
      index += 1;
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      translated += char;
      index += 1;
      continue;
    }

    if (char === '-' && sql[index + 1] === '-') {
      const lineEnd = sql.indexOf('\n', index);
      const end = lineEnd === -1 ? sql.length : lineEnd;
      translated += sql.slice(index, end);
      index = end;
      continue;
    }

    if (char === '?') {
      placeholders += 1;
      translated += `$${placeholders}`;
      index += 1;
      continue;
    }

    translated += char;
    index += 1;
  }

  if (placeholders !== params.length) {
    throw new Error(`Requête PostgreSQL : ${placeholders} paramètre(s) attendu(s), ${params.length} fourni(s)`);
  }

  return translated;
}

async function runQuery(client, sql, params) {
  const values = params ?? [];
  const result = await client.query(toPostgres(sql, values), values);
  return [normalizeRows(result.rows ?? [])];
}

async function runExecute(client, sql, params) {
  const values = params ?? [];
  const result = await client.query(toPostgres(sql, values), values);
  return [{ affectedRows: result.rowCount ?? 0, changedRows: result.rowCount ?? 0 }];
}

export async function query(sql, params) {
  return runQuery(pgPool, sql, params);
}

export async function execute(sql, params) {
  return runExecute(pgPool, sql, params);
}

export async function getConnection() {
  const client = await pgPool.connect();
  let released = false;

  const release = () => {
    if (released) return;
    released = true;
    client.release();
  };

  return {
    query: (sql, params) => runQuery(client, sql, params),
    execute: (sql, params) => runExecute(client, sql, params),
    release,
  };
}

export default { pool, query, execute, getConnection };
