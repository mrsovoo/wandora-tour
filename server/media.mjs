/**
 * Operator videolari uchun saqlash qatlami.
 *
 * - `BLOB_READ_WRITE_TOKEN` bo‘lsa — Vercel Blob (serverless hosting uchun).
 * - Aks holda — lokal disk (`MEDIA_DIR`), API `/media/reels/*` orqali beradi.
 *
 * Ikkala holatda ham fayl URL’i o‘sha-o‘sha bo‘lib qaytadi va bazaga yoziladi.
 */
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const TYPES = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

export function mediaDriver() {
  return process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "disk";
}

export function mediaDir() {
  return path.resolve(process.cwd(), process.env.MEDIA_DIR || "media/reels");
}

export function mediaUrlPath() {
  return (process.env.MEDIA_URL_PATH || "/media/reels").replace(/\/+$/, "");
}

/** @returns {Promise<{name:string, url:string, driver:"blob"|"disk"}>} */
export async function storeMedia(buffer, extension) {
  const ext = String(extension || ".mp4").startsWith(".")
    ? String(extension).toLowerCase()
    : `.${String(extension).toLowerCase()}`;
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const contentType = TYPES[ext.replace(".", "")] || "application/octet-stream";

  if (mediaDriver() === "blob") {
    const { put } = await import("@vercel/blob");
    const blob = await put(`reels/${name}`, buffer, {
      access: "public",
      contentType,
      addRandomSuffix: false,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return { name, url: blob.url, driver: "blob" };
  }

  const dir = mediaDir();
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buffer);
  return { name, url: `${mediaUrlPath()}/${name}`, driver: "disk" };
}
