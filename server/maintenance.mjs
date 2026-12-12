/**
 * Xizmat vazifalari — ham CLI (`npm run db:reset`, `npm run telegram:webhook`),
 * ham API (`POST /api/admin/reset`, `/api/admin/webhook`) shu yerdan foydalanadi,
 * shuning uchun saytni brauzerdan boshqarish uchun terminal kerak emas.
 */
import fs from "node:fs";
import path from "node:path";
import { query } from "./db.mjs";
import { registerWebhook } from "./telegram-ingest.mjs";

export async function databaseCounts() {
  const { rows } = await query(
    `select
       (select count(*)::int from reels) as reels,
       (select count(*)::int from reel_likes) as likes,
       (select count(*)::int from reel_comments) as comments,
       (select count(*)::int from operators) as operators`
  );
  return rows[0];
}

/**
 * Bazani “nol” holatga keltiradi: reels + layklar + izohlar o‘chadi.
 * `wipeOperators` bo‘lsa operatorlar ham. Sxema idempotent — qayta qo‘llanadi.
 */
export async function resetDatabase({ wipeOperators = false } = {}) {
  const before = await databaseCounts();

  const schema = fs.readFileSync(path.resolve(process.cwd(), "db/schema.sql"), "utf8");
  await query(schema);
  await query("truncate table reel_likes, reel_comments, reels restart identity cascade");
  if (wipeOperators) await query("truncate table operators cascade");

  const after = await databaseCounts();
  return { before, after, wipedOperators: Boolean(wipeOperators) };
}

/** Telegram webhook’ni shu manzilga ulaydi va Telegram javobini qaytaradi. */
export async function connectTelegramWebhook(url) {
  if (!url) throw new Error("webhook_url_missing");
  const result = await registerWebhook(url);
  return { url, description: result?.description || "ok", result };
}
