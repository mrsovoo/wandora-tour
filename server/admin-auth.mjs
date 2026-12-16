/**
 * Admin panelga kirish — serverda tekshiriladi.
 *
 * Parol env’da turadi (`ADMIN_PASSWORD`, sukut: `demo`), login `ADMIN_LOGIN`
 * (sukut: `demo`). Muvaffaqiyatli kirishdan keyin imzolangan token beriladi:
 *
 *   <muddat>.<hmac>   —  HMAC-SHA256(secret, muddat)
 *
 * Token holatsiz (stateless): bazaga yozilmaydi, sirni bilgan server uni
 * istalgan vaqtda tekshira oladi. Muddati o‘tgach admin panel yana parol
 * so‘raydi. Sir: `ADMIN_SECRET` → `STUDIO_KEY` → parolning o‘zi.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

const TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function adminLoginValue() {
  return String(process.env.ADMIN_LOGIN || "demo").trim().toLowerCase();
}

export function adminPasswordValue() {
  return String(process.env.ADMIN_PASSWORD || "demo");
}

function secret() {
  return String(process.env.ADMIN_SECRET || process.env.STUDIO_KEY || adminPasswordValue());
}

function mac(exp) {
  return createHmac("sha256", secret()).update(String(exp)).digest("hex");
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Login/parol to‘g‘rimi? */
export function checkAdminCredentials(login, password) {
  const id = String(login || "").trim().toLowerCase();
  const pass = String(password ?? "");
  if (!id || !pass) return false;
  return safeEqual(id, adminLoginValue()) && safeEqual(pass, adminPasswordValue());
}

export function createAdminToken() {
  const exp = Date.now() + TTL_MS;
  return { token: `${exp}.${mac(exp)}`, expiresAt: new Date(exp).toISOString() };
}

/** `authorization: Bearer <token>` sarlavhasidagi tokenni tekshiradi. */
export function verifyAdminToken(headerValue) {
  const raw = String(headerValue || "").replace(/^Bearer\s+/i, "").trim();
  if (!raw) return false;
  const [exp, signature] = raw.split(".");
  if (!exp || !signature) return false;
  const expiry = Number(exp);
  if (!Number.isFinite(expiry) || expiry < Date.now()) return false;
  return safeEqual(signature, mac(expiry));
}
