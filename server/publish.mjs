/**
 * Minimal publication service for the Wandora studio.
 *
 * POST /api/publish
 * { "channel": "@wandoratour", "text": "...", "photoUrl": "https://...", "siteUrl": "..." }
 *
 * Run:
 *   cp .env.example .env      # fill in TELEGRAM_BOT_TOKEN
 *   npm run publish           # reads .env, listens on PORT (8787)
 *
 * The bot must be an administrator of the channel with "post messages" rights.
 * For reels + Telegram in one process use `npm run api` (server/api.mjs).
 */
import http from "node:http";
import { loadEnv } from "./env.mjs";
import { publishToTelegram } from "./telegram.mjs";

loadEnv();

const PORT = Number(process.env.PORT || 8787);
const ORIGIN = process.env.ALLOWED_ORIGIN || "*";

function json(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return json(res, 204, {});
  if (req.method !== "POST" || !req.url.startsWith("/api/publish")) {
    return json(res, 404, { ok: false, error: "not_found" });
  }

  let raw = "";
  for await (const chunk of req) raw += chunk;

  try {
    const payload = JSON.parse(raw || "{}");
    const result = await publishToTelegram(payload);
    return json(res, 200, result);
  } catch (error) {
    const status = error.status || 502;
    return json(res, status, { ok: false, error: String(error.message || error) });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Wandora publish service on http://0.0.0.0:${PORT}/api/publish`);
});
