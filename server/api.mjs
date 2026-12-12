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
import { loadEnv } from "./env.mjs";
import { databaseConfigured, query } from "./db.mjs";
import { telegramConfigured, publishToTelegram } from "./telegram.mjs";
import {
  listReels,
  setLike,
  listComments,
  addComment,
  createReel,
} from "./reels.mjs";

loadEnv();

const PORT = Number(process.env.PORT || 8787);
const ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const STUDIO_KEY = process.env.STUDIO_KEY || "";
const BODY_LIMIT = 32 * 1024;
const WRITE_LIMIT = Number(process.env.WRITE_LIMIT_PER_MIN || 60);

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", ORIGIN);
  res.setHeader("Vary", "Origin");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, X-Session-Id, X-Studio-Key"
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
  const isWrite = method !== "GET";

  if (path === "/api/health") {
    const info = {
      ok: true,
      database: databaseConfigured() ? "neon" : "demo",
      telegram: telegramConfigured(),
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

  const likeMatch = path.match(/^\/api\/reels\/([^/]+)\/like$/);
  if (likeMatch && method === "POST") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    if (!throttle(req, res)) return undefined;
    const body = await readJson(req);
    const session = text(body.sessionId || sessionFrom(req, url), 64);
    if (!session) return json(res, 400, { ok: false, error: "sessionId is required" });
    const result = await setLike(
      decodeURIComponent(likeMatch[1]),
      session,
      Boolean(body.liked)
    );
    return json(res, 200, { ok: true, ...result });
  }

  const commentsMatch = path.match(/^\/api\/reels\/([^/]+)\/comments$/);
  if (commentsMatch && method === "GET") {
    if (!databaseConfigured()) {
      return json(res, 503, { ok: false, configured: false, error: "database_not_configured" });
    }
    const id = decodeURIComponent(commentsMatch[1]);
    const comments = await listComments(id);
    return json(res, 200, { ok: true, comments, commentCount: comments.length });
  }

  if (commentsMatch && method === "POST") {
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
    const result = await addComment(decodeURIComponent(commentsMatch[1]), {
      name,
      text: message,
      sessionId: text(body.sessionId || sessionFrom(req, url), 64) || null,
    });
    return json(res, 201, { ok: true, ...result });
  }

  if (path === "/api/publish" && method === "POST") {
    if (!throttle(req, res)) return undefined;
    const body = await readJson(req);
    const result = await publishToTelegram(body);
    return json(res, 200, result);
  }

  return json(res, 404, { ok: false, error: "not_found" });
}

const server = http.createServer(async (req, res) => {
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
});

server.listen(PORT, "0.0.0.0", () => {
  const db = databaseConfigured() ? "Neon" : "demo (DATABASE_URL yo‘q)";
  console.log(`Wandora API on http://0.0.0.0:${PORT} · database: ${db}`);
});
