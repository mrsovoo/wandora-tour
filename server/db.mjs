/**
 * Neon / Postgres connection for the API server.
 *
 * DATABASE_URL is server-side only — it is never exposed through VITE_*.
 * Example Neon string:
 *   postgresql://user:pass@ep-cool-name-123456.eu-central-1.aws.neon.tech/neondb?sslmode=require
 */
import pg from "pg";
import { loadEnv } from "./env.mjs";

loadEnv();

let pool = null;

export function databaseUrl() {
  return (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();
}

export function databaseConfigured() {
  return Boolean(databaseUrl());
}

function sslOptions(url) {
  if (/sslmode=(require|verify-ca|verify-full)/.test(url) || /\.neon\.tech/.test(url)) {
    // Neon presents a valid certificate; managed hosts behind poolers sometimes
    // do not, so we encrypt without pinning the CA instead of failing to boot.
    return { rejectUnauthorized: false };
  }
  return undefined;
}

export function getPool() {
  if (!pool) {
    const url = databaseUrl();
    if (!url) throw new Error("DATABASE_URL is not set");
    pool = new pg.Pool({
      connectionString: url,
      ssl: sslOptions(url),
      max: Number(process.env.PG_POOL_MAX || 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
    });
    pool.on("error", (error) => console.error("[db] pool error:", error.message));
  }
  return pool;
}

export async function query(text, params) {
  return getPool().query(text, params);
}

export async function closePool() {
  if (!pool) return;
  const current = pool;
  pool = null;
  await current.end().catch(() => {});
}
