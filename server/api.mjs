/**
 * Wandora Tour API — reels from Neon + Telegram publishing in one process.
 *
 *   GET  /api/health                  → { ok, database, telegram }
 *   GET  /api/reels?session=<id>      → { ok, reels: [...] }
 *   POST /api/reels                   → studio publishes a reel (0 likes/0 comments)
 *   POST /api/reels/:id/like          → { sessionId, liked }
 *   GET  /api/reels/:id/comments      → { ok, comments, commentCount }
 *   POST /api/reels/:id/comments      → { name, text, sessionId }
 *   POST /api/publish                 → Telegram channel post
 *
 * Run:  npm run api   (reads .env, listens on PORT, default 8787)
 * Neon: DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadEnv } from "./env.mjs";
import { databaseConfigured, query } from "./db.mjs";
import { telegramConfigured, publishToTelegram } from "./telegram.mjs";
import {
  listReels,
  setLike,
  listComments,
  addComment,
  createReel,
  deleteReel,
} from "./reels.mjs";
import {
  listOperators,
  createOperator,
  removeOperator,
} from "./operators.mjs";
import {
  handleTelegramUpdate,
  ingestConfigured,
  ingestStorage,
  ingestStorageReady,
  ingestStorageHint,
  ensureWebhook,
  botInfo,
  botIdentity,
  botEvents,
  adminIds,
  webhookSecret,
} from "./telegram-ingest.mjs";
import { mediaDir, mediaUrlPath, mediaMeta, mediaChunk } from "./media.mjs";
import { listPosts, getPost } from "./posts.mjs";
import { listOffers, getOffer } from "./offers.mjs";
import { createLead, deleteLead, leadsChatTarget, listLeads, updateLeadStatus } from "./leads.mjs";
import {
  changeAdminCredentials,
  checkAdminCredentials,
  createAdminToken,
  currentAdminLogin,
  verifyAdminToken,
} from "./admin-auth.mjs";
import { databaseCounts, resetDatabase, connectTelegramWebhook } from "./maintenance.mjs";
import { ensureSchema } from "./schema.mjs";

loadEnv();

const PORT = Number(process.env.PORT || 8787);
const MEDIA_ROOT = mediaDir();
const MEDIA_PREFIX = mediaUrlPath();
const ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const STUDIO_KEY = process.env.STUDIO_KEY || "";
const BODY_LIMIT = 32 * 1024;
const WRITE_LIMIT = Number(process.env.WRITE_LIMIT_PER_MIN || 60);

/** So‘rov kelgan haqiqiy manzil (Vercel’da proxy sarlavhalari orqali). */
function requestOrigin(req) {
  const configured = (process.env.PUBLIC_API_URL || "").replace(/\/+$/, "");
  if (configured) return configured;
  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
  const proto = req.headers["x-forwarded-proto"] || "http";
  return `${String(proto).split(",")[0]}://${String(host).split(",")[0]}`;
}

/**
 * Admin amallari: `Authorization: Bearer <token>` (panel) yoki eski usul
 * `x-studio-key` (skriptlar). Token bo‘lmasa — 401.
 */
async function adminOnly(req, res) {
  if (verifyAdminToken(req.headers.authorization)) return true;
  if (STUDIO_KEY && req.headers["x-studio-key"] === STUDIO_KEY) return true;
  json(res, 401, { ok: false, error: "admin_auth_required" });
  return false;
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", ORIGIN);
  res.setHeader("Vary", "Origin");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, X-Session-Id, X-Studio-Key, Authorization, X-Lead-Token"
  );
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

function json(res, status, body) {
  cors(res);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  // Vercel Node runtime body’ni o‘zi o‘qib qo‘yishi mumkin — shunda stream bo‘sh
  // bo‘ladi va `req.body` ishlatiladi. Lokal serverda esa stream o‘qiladi.
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
    const text = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      throw Object.assign(new Error("invalid json"), { status: 400 });
    }
  }

  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > BODY_LIMIT) {
      throw Object.assign(new Error("payload too large"), { status: 413 });
    }
  }
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error("invalid json"), { status: 400 });
  }
}

// Very small in-memory guard so a public write endpoint cannot be hammered.
const hits = new Map();
function throttle(req, res) {
  const ip =
    req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() ||
    req.socket.remoteAddress ||
    "unknown";
  const now = Date.now();
  const slot = hits.get(ip) || { count: 0, reset: now + 60_000 };
  if (now > slot.reset) {
    slot.count = 0;
    slot.reset = now + 60_000;
  }
  slot.count += 1;
  hits.set(ip, slot);
  if (hits.size > 2000) hits.clear();
  if (slot.count > WRITE_LIMIT) {
    json(res, 429, { ok: false, error: "too_many_requests" });
    return false;
  }
  return true;
}

function sessionFrom(req, url) {
  const raw =
    url.searchParams.get("session") ||
    req.headers["x-session-id"]?.toString() ||
    "";
  const clean = raw.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  return clean.length >= 6 ? clean : "";
}

const MEDIA_TYPES = {
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

/** Operator videolari: Range so‘rovlari bilan (Safari ham ijro etadi). */
function serveMedia(req, res, name) {
  const safe = /^[a-z0-9._-]+$/i.test(name) && !name.includes("..");
  if (!safe) return json(res, 404, { ok: false, error: "not_found" });

  const file = path.join(MEDIA_ROOT, name);
  let stat;
  try {
    stat = fs.statSync(file);
  } catch {
    return json(res, 404, { ok: false, error: "not_found" });
  }

  const type = MEDIA_TYPES[path.extname(name).toLowerCase()] || "application/octet-stream";
  const headers = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Access-Control-Allow-Origin": ORIGIN,
  };

  const range = req.headers.range;
  if (range) {
    const [rawStart, rawEnd] = String(range).replace("bytes=", "").split("-");
    const start = Math.max(0, Number(rawStart) || 0);
    const end = Math.min(
      rawEnd ? Number(rawEnd) : stat.size - 1,
      stat.size - 1
    );
    if (start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      return res.end();
    }
    res.writeHead(206, {
      ...headers,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Content-Length": end - start + 1,
    });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }

  res.writeHead(200, { ...headers, "Content-Length": stat.size });
  return fs.createReadStream(file).pipe(res);
}

/**
 * Bazadagi fayl (`media_blobs`): Range bilan beriladi, shuning uchun iOS Safari
 * ham videoni ijro etadi. Bo‘lak 4 MB dan oshmaydi (serverless javob chegarasi).
 */
const MEDIA_CHUNK = 4 * 1024 * 1024;

async function serveDbMedia(req, res, url) {
  const name = url.searchParams.get("id") || "";
  const meta = await mediaMeta(name);
  if (!meta) return json(res, 404, { ok: false, error: "not_found" });

  const headers = {
    "Content-Type": meta.mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Access-Control-Allow-Origin": ORIGIN,
  };

  let start = 0;
  let end = meta.size - 1;
  let status = 200;

  const range = req.headers.range;
  if (range) {
    const [rawStart, rawEnd] = String(range).replace("bytes=", "").split("-");
    start = Math.max(0, Number(rawStart) || 0);
    end = Math.min(rawEnd ? Number(rawEnd) : meta.size - 1, meta.size - 1);
    status = 206;
    if (start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${meta.size}` });
      return res.end();
    }
  }

  if (end - start + 1 > MEDIA_CHUNK) {
    end = Math.min(meta.size - 1, start + MEDIA_CHUNK - 1);
    status = 206;
  }

  const length = end - start + 1;
  const responseHeaders = { ...headers, "Content-Length": length };
  if (status === 206) responseHeaders["Content-Range"] = `bytes ${start}-${end}/${meta.size}`;
  res.writeHead(status, responseHeaders);
  if (req.method === "HEAD" || !length) return res.end();

  const chunk = await mediaChunk(name, start, length);
  return res.end(chunk);
}

function fail(res, error) {
  const status = error.status || 500;
  const code = error.code;
  if (code === "42P01") {
    return json(res, 503, {
      ok: false,
      error: "schema_missing",
      hint: "npm run db:seed",
    });
  }
  if (code === "23503") {
    return json(res, 404, { ok: false, error: "reel_not_found" });
  }
  if (code === "23505") {
    return json(res, 409, { ok: false, error: "already_exists" });
  }
  if (status >= 500 && status !== 503) console.error("[api]", error);
  return json(res, status, { ok: false, error: String(error.message || error) });
}

function text(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

async function route(req, res, url) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = req.method || "GET";

  if (path.startsWith(`${MEDIA_PREFIX}/`) && (method === "GET" || method === "HEAD")) {
    return serveMedia(req, res, path.slice(MEDIA_PREFIX.length + 1));
  }

  // Bo‘sh Neon bazasi birinchi so‘rovda o‘zi sxemani oladi (idempotent).
  if (path.startsWith("/api/") && databaseConfigured()) {
    await ensureSchema();
  }
  const isWrite = method !== "GET";

  if (path === "/api/health") {
    const webhookStatus = await ensureWebhook(requestOrigin(req));
    const me = await botIdentity();
    const info = {
      ok: true,
      database: databaseConfigured() ? "neon" : "demo",
      telegram: telegramConfigured(),
      telegramWebhook: ingestConfigured(),
      botUsername: me?.username ? `@${me.username}` : process.env.TELEGRAM_BOT_USERNAME || null,
      media: MEDIA_PREFIX,
      mediaStorage: ingestStorage(),
      mediaReady: ingestStorageReady(),
      mediaHint: ingestStorageHint(),
      webhookStatus,
    };
    if (databaseConfigured()) {
      try {
        await query("select 1");
        info.connected = true;
      } catch (error) {
        info.ok = false;
        info.database = "down";
        info.connected = false;
        info.error = error.message;
      }
    }
    // Health is a status report: always 200 so clients can read the mode
    // without a noisy 5xx in the browser console.
    return json(res, 200, info);
  }

  // Bazadagi media: `/api/media?id=<nom>` (Range qo‘llab-quvvatlanadi).
  if (path === "/api/media" && (method === "GET" || method === "HEAD")) {
    if (!databaseConfigured()) return json(res, 503, { ok: false, error: "database_not_configured" });
    return serveDbMedia(req, res, url);
  }

  // Guruh topikidan kelgan tur takliflari — `/tours` sahifasi.
  if ((path === "/api/offers" || path === "/api/tours/offers") && method === "GET") {
    if (!databaseConfigured()) return json(res, 200, { ok: true, offers: [] });
    const id = url.searchParams.get("id");
    if (id) {
      const offer = await getOffer(id);
      return json(res, offer ? 200 : 404, offer ? { ok: true, offer } : { ok: false, error: "not_found" });
    }
    const offers = await listOffers(Number(url.searchParams.get("limit")) || 30);
    return json(res, 200, { ok: true, source: "neon", offers });
  }

  // Lidlar: tashqi lid-botlar va sayt formasi → admin panel.
  // Joriy login (kirish ekranida emas — panel ichida ko‘rsatish uchun).
  if ((path === "/api/admin/whoami" || path === "/api/whoami") && method === "GET") {
    if (!(await adminOnly(req, res))) return undefined;
    return json(res, 200, { ok: true, login: await currentAdminLogin() });
  }

  // Login/parolni almashtirish — faqat joriy parolni bilgan admin.
  if (
    (path === "/api/admin/credentials" || path === "/api/admin/password") &&
    method === "POST"
  ) {
    if (!(await adminOnly(req, res))) return undefined;
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, error: "database_not_configured" });
    }
    await ensureSchema();
    const body = await readJson(req);
    const result = await changeAdminCredentials({
      login: body?.login || (await currentAdminLogin()),
      currentPassword: body?.current_password || body?.currentPassword,
      password: body?.password || body?.new_password,
    });
    if (!result.ok) return json(res, 400, { ok: false, error: result.error });
    return json(res, 200, { ok: true, login: await currentAdminLogin() });
  }

  // Admin panelga kirish. GET — tekshiruv (route tirikmi), POST — kirish.
  if ((path === "/api/admin/login" || path === "/api/login") && method === "GET") {
    return json(res, 200, { ok: true, ready: true, method: "POST" });
  }
  if ((path === "/api/admin/login" || path === "/api/login") && method === "POST") {
    if (!throttle(req, res)) return undefined;
    try {
      const body = await readJson(req);
      if (!(await checkAdminCredentials(body?.login, body?.password))) {
        return json(res, 401, { ok: false, error: "login_or_password_incorrect" });
      }
      const { token, expiresAt } = createAdminToken();
      return json(res, 200, { ok: true, token, expiresAt, login: await currentAdminLogin() });
    } catch (error) {
      console.error("[api/admin/login]", error?.stack || error);
      return json(res, 500, {
        ok: false,
        error: "login_failed",
        detail: String(error?.message || error).slice(0, 160),
      });
    }
  }

  if (path === "/api/leads" && method === "POST") {
    if (!databaseConfigured()) return json(res, 503, { ok: false, error: "database_not_configured" });
    if (!throttle(req, res)) return undefined;
    const intakeToken = process.env.LEAD_INTAKE_TOKEN || "";
    if (intakeToken && req.headers["x-lead-token"] !== intakeToken) {
      return json(res, 401, { ok: false, error: "lead_token_required" });
    }
    const body = await readJson(req);
    try {
      // Turli botlar turli nomlashadi — keng tarqalgan aliaslarni qabul qilamiz.
      const pick = (...keys) => {
        for (const key of keys) {
          const value = body?.[key];
          if (value !== undefined && value !== null && String(value).trim() !== "") return value;
        }
        return undefined;
      };
      const result = await createLead({
        name: pick("name", "full_name", "fullname", "ism", "first_name"),
        phone: pick("phone", "phone_number", "phonenumber", "tel", "telefon", "number", "raqam"),
        username: pick("username", "tg_username", "telegram", "user_name", "login"),
        source: pick("source", "utm_source", "manba", "bot", "campaign") || (intakeToken ? "bot" : "site"),
        interest: pick("interest", "tour", "destination", "mahsulot", "product", "subject"),
        message: pick("message", "note", "comment", "izoh", "text", "description"),
        budget: pick("budget", "byudjet", "sum"),
        meta: body?.meta && typeof body.meta === "object" ? body.meta : null,
      });
      if (!result.ok) return json(res, 400, { ok: false, error: result.error });
      return json(res, 200, {
        ok: true,
        duplicate: Boolean(result.duplicate),
        lead: { id: result.lead.id, status: result.lead.status },
      });
    } catch (error) {
      console.error("[api/leads]", error.message || error);
      return json(res, 500, { ok: false, error: "insert_failed" });
    }
  }

  if (path === "/api/leads" && method === "GET") {
    if (!databaseConfigured()) return json(res, 200, { ok: true, leads: [], counts: {} });
    if (!(await adminOnly(req, res))) return undefined;
    const { leads, counts } = await listLeads({
      limit: Number(url.searchParams.get("limit")) || 100,
      status: url.searchParams.get("status") || "",
      q: url.searchParams.get("q") || "",
    });
    return json(res, 200, { ok: true, source: "neon", leads, counts });
  }

  // Holatni yangilash. POST ishlatiladi — CORS preflight muammosi bo‘lmasin.
  if ((path === "/api/leads/status" || path === "/api/leads/update") && method === "POST") {
    if (!databaseConfigured()) return json(res, 503, { ok: false, error: "database_not_configured" });
    if (!(await adminOnly(req, res))) return undefined;
    const body = await readJson(req);
    if (!body?.id) return json(res, 400, { ok: false, error: "id_required" });
    const result = await updateLeadStatus(body.id, String(body.status || ""), body.owner);
    return json(res, result.ok ? 200 : 400, result);
  }

  if ((path === "/api/leads/delete" || path === "/api/leads/remove") && method === "POST") {
    if (!databaseConfigured()) return json(res, 503, { ok: false, error: "database_not_configured" });
    if (!(await adminOnly(req, res))) return undefined;
    const body = await readJson(req);
    if (!body?.id) return json(res, 400, { ok: false, error: "id_required" });
    const removed = await deleteLead(body.id);
    return json(res, removed ? 200 : 404, { ok: removed, error: removed ? undefined : "not_found" });
  }

  // Botga/kanalga tashlangan rasmlar — "Yangiliklar" bo‘limi.
  if ((path === "/api/posts" || path === "/api/news") && method === "GET") {
    if (!databaseConfigured()) return json(res, 200, { ok: true, posts: [] });
    const id = url.searchParams.get("id");
    if (id) {
      const post = await getPost(id);
      return json(res, post ? 200 : 404, post ? { ok: true, post } : { ok: false, error: "not_found" });
    }
    const posts = await listPosts(Number(url.searchParams.get("limit")) || 60);
    return json(res, 200, { ok: true, source: "neon", posts });
  }

  if (path === "/api/reels" && method === "GET") {
    if (!databaseConfigured()) {
      return json(res, 503, {
        ok: false,
        configured: false,
        error: "database_not_configured",
        hint: "DATABASE_URL ni .env ga qo‘shing",
      });
    }
    const reels = await listReels(sessionFrom(req, url));
    return json(res, 200, { ok: true, source: "neon", reels });
  }

  if (path === "/api/reels" && method === "POST") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (STUDIO_KEY && req.headers["x-studio-key"] !== STUDIO_KEY) {
      return json(res, 401, { ok: false, error: "studio_key_required" });
    }
    if (!throttle(req, res)) return undefined;
    const body = await readJson(req);
    const reel = await createReel({ ...body, sessionId: sessionFrom(req, url) });
    return json(res, 201, { ok: true, reel });
  }

  const reelMatch = path.match(/^\/api\/reels\/([^/]+)$/);
  if ((reelMatch || path === "/api/reel") && method === "DELETE") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (STUDIO_KEY && req.headers["x-studio-key"] !== STUDIO_KEY) {
      return json(res, 401, { ok: false, error: "studio_key_required" });
    }
    const target = reelMatch ? decodeURIComponent(reelMatch[1]) : text(url.searchParams.get("id"), 120);
    if (!target) return json(res, 400, { ok: false, error: "id is required" });
    const removed = await deleteReel(target);
    return json(res, removed ? 200 : 404, { ok: removed });
  }

  const likeMatch = path.match(/^\/api\/reels\/([^/]+)\/like$/);
  if ((likeMatch || path === "/api/like") && method === "POST") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (!throttle(req, res)) return undefined;
    const body = await readJson(req);
    const session = text(body.sessionId || sessionFrom(req, url), 64);
    if (!session) return json(res, 400, { ok: false, error: "sessionId is required" });
    const likeId = likeMatch ? decodeURIComponent(likeMatch[1]) : text(body.id, 120);
    if (!likeId) return json(res, 400, { ok: false, error: "id is required" });
    const result = await setLike(likeId, session, Boolean(body.liked));
    return json(res, 200, { ok: true, ...result });
  }

  const commentsMatch = path.match(/^\/api\/reels\/([^/]+)\/comments$/);
  if ((commentsMatch || path === "/api/comments") && method === "GET") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    const id = commentsMatch
      ? decodeURIComponent(commentsMatch[1])
      : text(url.searchParams.get("id"), 120);
    if (!id) return json(res, 200, { ok: true, comments: [], commentCount: 0 });
    const comments = await listComments(id);
    return json(res, 200, { ok: true, comments, commentCount: comments.length });
  }

  if ((commentsMatch || path === "/api/comments") && method === "POST") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (!throttle(req, res)) return undefined;
    const body = await readJson(req);
    const name = text(body.name, 60) || "Mehmon";
    const message = text(body.text, 600);
    if (message.length < 1) {
      return json(res, 400, { ok: false, error: "text is required" });
    }
    const commentId = commentsMatch
      ? decodeURIComponent(commentsMatch[1])
      : text(body.id, 120);
    if (!commentId) return json(res, 400, { ok: false, error: "id is required" });
    const result = await addComment(commentId, {
      name,
      text: message,
      sessionId: text(body.sessionId || sessionFrom(req, url), 64) || null,
    });
    return json(res, 201, { ok: true, ...result });
  }

  if (path === "/api/operators" && method === "GET") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    const operators = await listOperators();
    const me = await botIdentity();
    return json(res, 200, {
      ok: true,
      operators,
      botUsername: me?.username ? `@${me.username}` : process.env.TELEGRAM_BOT_USERNAME || null,
      webhook: ingestConfigured(),
      storage: { driver: ingestStorage(), ready: ingestStorageReady(), hint: ingestStorageHint() },
      webhookUrl: process.env.PUBLIC_API_URL
        ? `${process.env.PUBLIC_API_URL.replace(/\/+$/, "")}/api/telegram`
        : null,
    });
  }

  if (path === "/api/operators" && method === "POST") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (STUDIO_KEY && req.headers["x-studio-key"] !== STUDIO_KEY) {
      return json(res, 401, { ok: false, error: "studio_key_required" });
    }
    if (!throttle(req, res)) return undefined;
    const body = await readJson(req);
    const operator = await createOperator(body);
    return json(res, 201, { ok: true, operator });
  }

  const operatorMatch = path.match(/^\/api\/operators\/([^/]+)$/);
  if ((operatorMatch || path === "/api/operator") && method === "DELETE") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (STUDIO_KEY && req.headers["x-studio-key"] !== STUDIO_KEY) {
      return json(res, 401, { ok: false, error: "studio_key_required" });
    }
    const operatorId = operatorMatch
      ? decodeURIComponent(operatorMatch[1])
      : text(url.searchParams.get("id"), 120);
    if (!operatorId) return json(res, 400, { ok: false, error: "id is required" });
    const removed = await removeOperator(operatorId);
    return json(res, removed ? 200 : 404, { ok: removed });
  }

  // ── Admin: terminal kerak bo‘lmagan xizmat amallari ─────────────────────
  // Diagnostika: yo‘l va segmentlar soni (routing tekshiruvi uchun).
  if (path.startsWith("/api/probe") && method === "GET") {
    return json(res, 200, {
      ok: true,
      path,
      segments: path.split("/").filter(Boolean).length,
    });
  }

  // Bot haqiqatan ishlayaptimi: getMe + getWebhookInfo (sirsiz).
  if (path === "/api/bot" && method === "GET") {
    const info = await botInfo();
    let operators = null;
    if (databaseConfigured()) {
      try {
        await ensureSchema();
        const { rows } = await query("select count(*)::int as total from operators");
        operators = rows[0]?.total ?? 0;
      } catch (error) {
        operators = null;
      }
    }
    const events = databaseConfigured() ? await botEvents(5) : [];
    // Tur takliflari qaysi guruh/topikdan olinayotgani — sozlashni tekshirish uchun.
    const teamChatId = String(process.env.TELEGRAM_TEAM_CHAT_ID || "").trim();
    const teamTopicId = String(process.env.TELEGRAM_TOPIC_ID || "").trim();
    return json(res, 200, {
      ok: true,
      ...info,
      operators,
      admins: adminIds().length,
      offers: {
        chatId: teamChatId || null,
        topicId: teamTopicId || null,
        bound: Boolean(teamChatId && teamTopicId),
        channel: process.env.TELEGRAM_CHANNEL_ID || null,
      },
      leadsIntake: {
        tokenRequired: Boolean(process.env.LEAD_INTAKE_TOKEN),
        endpoint: `${requestOrigin(req)}/api/leads`,
        telegramChat: await leadsChatTarget(),
      },
      events,
      lastEvent: events[0] || null,
      webhookUrlExpected: `${requestOrigin(req)}/api/telegram`,
    });
  }

  // `/api/status` — qisqa alias (ba'zi hostinglar `/api/admin/*` ni bloklaydi).
  if ((path === "/api/admin/status" || path === "/api/status") && method === "GET") {
    let counts = null;
    let countsError = null;
    if (databaseConfigured()) {
      try {
        counts = await databaseCounts();
      } catch (error) {
        countsError = String(error.message || error);
        console.error("[admin/status] counts", countsError);
      }
    }
    return json(res, 200, {
      ok: true,
      database: databaseConfigured(),
      telegram: telegramConfigured(),
      webhook: ingestConfigured(),
      storage: { driver: ingestStorage(), ready: ingestStorageReady(), hint: ingestStorageHint() },
      studioKeyRequired: Boolean(STUDIO_KEY),
      studioKeyOk: !STUDIO_KEY || req.headers["x-studio-key"] === STUDIO_KEY,
      webhookUrl: `${requestOrigin(req)}/api/telegram`,
      webhookStatus: await ensureWebhook(requestOrigin(req)),
      counts,
      countsError,
    });
  }

  if (
    (path === "/api/admin/reset" || path === "/api/setup/reset" || path === "/api/reset") &&
    method === "POST"
  ) {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (!(await adminOnly(req, res))) return undefined;
    const body = await readJson(req);
    if (String(body?.confirm || "").trim().toUpperCase() !== "RESET") {
      return json(res, 400, { ok: false, error: "confirm_required" });
    }
    const result = await resetDatabase({ wipeOperators: Boolean(body?.operators) });
    return json(res, 200, { ok: true, ...result });
  }

  if (
    (path === "/api/admin/webhook" ||
      path === "/api/setup/webhook" ||
      path === "/api/connect") &&
    method === "POST"
  ) {
    if (!ingestConfigured()) {
      return json(res, 503, { ok: false, error: "telegram_not_configured" });
    }
    if (!(await adminOnly(req, res))) return undefined;
    const body = await readJson(req);
    const url =
      (body?.url && String(body.url)) || `${requestOrigin(req)}/api/telegram`;
    try {
      const result = await connectTelegramWebhook(url);
      return json(res, 200, { ok: true, url: result.url, description: result.description });
    } catch (error) {
      return json(res, 502, { ok: false, error: String(error.message || error) });
    }
  }

  if ((path === "/api/telegram/webhook" || path === "/api/telegram") && method === "POST") {
    const secret = webhookSecret();
    if (!secret) {
      return json(res, 503, { ok: false, error: "webhook_not_configured" });
    }
    if (req.headers["x-telegram-bot-api-secret-token"] !== secret) {
      return json(res, 401, { ok: false, error: "bad_secret" });
    }
    if (!databaseConfigured()) {
      return json(res, 200, { ok: true, ignored: "database_not_configured" });
    }
    await ensureSchema();
    const update = await readJson(req);
    try {
      const result = await handleTelegramUpdate(update);
      return json(res, 200, result);
    } catch (error) {
      // Telegram 5xx javobni qayta yuboradi — bu bizga kerak.
      console.error("[telegram-ingest]", error);
      return json(res, 500, { ok: false, error: String(error.message || error) });
    }
  }

  if (path === "/api/publish" && method === "POST") {
    if (!throttle(req, res)) return undefined;
    const body = await readJson(req);
    const result = await publishToTelegram(body);
    return json(res, 200, result);
  }

  return json(res, 404, { ok: false, error: "not_found" });
}

/**
 * Bitta so‘rovni bajaradi — ham oddiy Node server, ham Vercel funksiyasi
 * (`api/[...path].mjs`) shu funksiyadan foydalanadi.
 */
export async function handleRequest(req, res) {
  if (req.method === "OPTIONS") {
    cors(res);
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  try {
    await route(req, res, url);
  } catch (error) {
    if (!res.headersSent) fail(res, error);
    else res.end();
  }
}

const isMain =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, "0.0.0.0", () => {
    const db = databaseConfigured() ? "Neon" : "demo (DATABASE_URL yo‘q)";
    console.log(`Wandora API on http://0.0.0.0:${PORT} · database: ${db}`);
  });
}
