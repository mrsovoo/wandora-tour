/**
 * Operator videolari va rasmlari uchun saqlash qatlami.
 *
 * Uch xil haydovchi (driver):
 *   1. `blob` — Vercel Blob (`BLOB_READ_WRITE_TOKEN` bo‘lsa).
 *   2. `db`   — Postgres/Neon (`media_blobs` jadvali, bytea). Serverless’da
 *               Blob ulanmagan bo‘lsa ham fayllar yo‘qolmaydi; sayt ularni
 *               `/api/media?id=<nom>` orqali Range bilan beradi.
 *   3. `disk` — lokal disk (`MEDIA_DIR`), faqat lokal ishlab chiqish uchun.
 *
 * `storeMedia` har holatda ham shu faylga doimiy havola qaytaradi va u bazaga
 * yoziladi.
 */
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { databaseConfigured, query } from "./db.mjs";

const TYPES = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

export function mediaDriver() {
  const forced = (process.env.MEDIA_DRIVER || "").toLowerCase();
  if (forced === "blob" || forced === "db" || forced === "disk") return forced;
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (databaseConfigured()) return "db";
  return "disk";
}

/**
 * Fayl saqlash mumkinmi?
 * `disk` haydovchisi serverless’da ishonchli emas (Vercel fayl tizimi vaqtincha),
 * shuning uchun u yerda faqat `blob` yoki `db` hisobga olinadi.
 */
export function mediaReady() {
  const driver = mediaDriver();
  if (driver === "blob") return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  if (driver === "db") return databaseConfigured();
  return !process.env.VERCEL;
}

export function mediaHint() {
  if (mediaReady()) return null;
  if (mediaDriver() === "blob") return "Vercel Blob tokeni yaroqsiz — videolar qabul qilinmaydi.";
  if (mediaDriver() === "db") return "Neon bazasi sozlanmagan — videolar qabul qilinmaydi.";
  return "Video saqlash sozlanmagan (Vercel’da DATABASE_URL yoki BLOB_READ_WRITE_TOKEN kerak).";
}

export function mediaDir() {
  return path.resolve(process.cwd(), process.env.MEDIA_DIR || "media/reels");
}

export function mediaUrlPath() {
  return (process.env.MEDIA_URL_PATH || "/media/reels").replace(/\/+$/, "");
}

/** Bazadagi fayl uchun ommaviy manzil (bitta segmentli API yo‘li). */
export function mediaDbUrl(name) {
  return `/api/media?id=${encodeURIComponent(name)}`;
}

function normalizeExtension(extension) {
  const raw = String(extension || ".mp4").toLowerCase();
  return raw.startsWith(".") ? raw : `.${raw}`;
}

/** @returns {Promise<{name:string, url:string, driver:"blob"|"db"|"disk"}>} */
export async function storeMedia(buffer, extension) {
  const ext = normalizeExtension(extension);
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const contentType = TYPES[ext.replace(".", "")] || "application/octet-stream";
  const driver = mediaDriver();

  if (driver === "blob") {
    const { put } = await import("@vercel/blob");
    const blob = await put(`reels/${name}`, buffer, {
      access: "public",
      contentType,
      addRandomSuffix: false,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return { name, url: blob.url, driver: "blob" };
  }

  if (driver === "db") {
    await query(
      `insert into media_blobs (name, mime, size, bytes)
       values ($1, $2, $3, $4)`,
      [name, contentType, buffer.length, buffer]
    );
    return { name, url: mediaDbUrl(name), driver: "db" };
  }

  const dir = mediaDir();
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buffer);
  return { name, url: `${mediaUrlPath()}/${name}`, driver: "disk" };
}

/** Bazadagi fayl haqida ma’lumot (yo‘q bo‘lsa null). */
export async function mediaMeta(name) {
  const safe = /^[a-z0-9._-]+$/i.test(String(name || "")) && !String(name).includes("..");
  if (!safe) return null;
  try {
    const { rows } = await query(
      "select name, mime, size from media_blobs where name = $1 limit 1",
      [name]
    );
    const row = rows[0];
    if (!row) return null;
    return { name: row.name, mime: row.mime, size: Number(row.size) };
  } catch {
    return null;
  }
}

/**
 * Bazadan faylning bir bo‘lagini o‘qiydi.
 * `start` — 0 dan boshlanadigan indeks, `length` — baytlar soni.
 */
export async function mediaChunk(name, start, length) {
  const { rows } = await query(
    "select substring(bytes from $2 + 1 for $3) as chunk from media_blobs where name = $1",
    [name, start, length]
  );
  return rows[0]?.chunk || Buffer.alloc(0);
}
