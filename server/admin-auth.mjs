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
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { databaseConfigured, query } from "./db.mjs";

const TTL_MS = 30 * 24 * 60 * 60 * 1000;

const DEFAULT_LOGIN = "demo";
const DEFAULT_PASSWORD = "demo";
const SETTINGS_LOGIN = "admin_login";
const SETTINGS_HASH = "admin_password_hash";

/** Standart (env yoki sukut) login. */
export function adminLoginValue() {
  return String(process.env.ADMIN_LOGIN || DEFAULT_LOGIN).trim().toLowerCase();
}

/** Standart parol — baza bo‘sh bo‘lganda ishlatiladi. */
export function adminPasswordValue() {
  return String(process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD);
}

/** Token siri barqaror bo‘lishi kerak — parol o‘zgarsa ham sessiya buzilmaydi. */
function secret() {
  return String(
    process.env.ADMIN_SECRET || process.env.STUDIO_KEY || "wandora-local-admin-secret"
  );
}

/* ------------------------------------------------------------ parol xeshi ---
 * Parol bazada `scrypt` xeshi ko‘rinishida turadi: `salt:hash`.
 * Panel ichidan o‘zgartirilganda shu yerga yoziladi.
 */

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(String(password ?? ""), salt, 64).toString("hex");
  return safeEqual(candidate, hash);
}

async function readSetting(key) {
  if (!databaseConfigured()) return null;
  try {
    const { rows } = await query("select value from bot_settings where key = $1", [key]);
    return rows[0]?.value ?? null;
  } catch {
    return null;
  }
}

async function writeSetting(key, value) {
  await query(
    `insert into bot_settings (key, value) values ($1, $2)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, String(value)]
  );
}

/** Panelda ko‘rinadigan joriy login (baza → env → sukut). */
export async function currentAdminLogin() {
  const stored = await readSetting(SETTINGS_LOGIN);
  return (stored || adminLoginValue()).toLowerCase();
}

/** Joriy parolni tekshirish: bazadagi xesh, aks holda env/sukut parol. */
export async function checkAdminCredentials(login, password) {
  const id = String(login || "").trim().toLowerCase();
  const pass = String(password ?? "");
  if (!id || !pass) return false;

  const expectedLogin = await currentAdminLogin();
  if (!safeEqual(id, expectedLogin)) return false;

  const storedHash = await readSetting(SETTINGS_HASH);
  if (storedHash) return verifyPassword(pass, storedHash);
  return safeEqual(pass, adminPasswordValue());
}

/** Parolni (va loginni) almashtirish — faqat joriy parolni bilgan admin. */
export async function changeAdminCredentials({ login, currentPassword, password }) {
  // Joriy parolni tekshiramiz (login o‘zgartirilayotgan bo‘lsa ham).
  const storedHash = await readSetting(SETTINGS_HASH);
  const passwordOk = storedHash
    ? verifyPassword(currentPassword, storedHash)
    : safeEqual(String(currentPassword ?? ""), adminPasswordValue());
  if (!passwordOk) return { ok: false, error: "current_password_incorrect" };

  const nextLogin = String(login || (await currentAdminLogin())).trim().toLowerCase();
  if (nextLogin.length < 3) return { ok: false, error: "login_too_short" };
  if (!databaseConfigured()) return { ok: false, error: "database_not_configured" };
  if (password) {
    const next = String(password);
    if (next.length < 4) return { ok: false, error: "password_too_short" };
    await writeSetting(SETTINGS_HASH, hashPassword(next));
  }
  await writeSetting(SETTINGS_LOGIN, nextLogin);
  return { ok: true };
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
