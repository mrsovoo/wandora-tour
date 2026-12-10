/**
 * Minimal publication service for the Wandora studio.
 *
 * It keeps the Telegram bot token on the server (never in the browser) and
 * accepts the payload the studio sends:
 *
 *   POST /api/publish
 *   { "channel": "@wandoratour", "text": "...", "photoUrl": "https://...", "siteUrl": "..." }
 *
 * Run:
 *   TELEGRAM_BOT_TOKEN=123:abc TELEGRAM_CHANNEL_ID=@wandoratour node server/publish.mjs
 *
 * The bot must be an administrator of the channel with "post messages" rights.
 * Then build the site with VITE_TELEGRAM_ENDPOINT pointing here, e.g.
 *   VITE_TELEGRAM_ENDPOINT=https://api.example.com/api/publish npm run build
 */
import http from "node:http";

const PORT = Number(process.env.PORT || 8787);
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const DEFAULT_CHANNEL = process.env.TELEGRAM_CHANNEL_ID;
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

async function callTelegram(method, payload) {
  const response = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!data.ok) throw new Error(data.description || "Telegram API error");
  return data.result;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return json(res, 204, {});
  if (req.method !== "POST" || !req.url.startsWith("/api/publish")) {
    return json(res, 404, { ok: false, error: "not_found" });
  }
  if (!TOKEN) {
    return json(res, 500, { ok: false, error: "TELEGRAM_BOT_TOKEN is not set" });
  }

  let raw = "";
  for await (const chunk of req) raw += chunk;

  try {
    const { channel = DEFAULT_CHANNEL, text, photoUrl, siteUrl } = JSON.parse(raw || "{}");
    if (!channel) return json(res, 400, { ok: false, error: "channel is required" });
    if (!text || text.trim().length < 3) {
      return json(res, 400, { ok: false, error: "text is required" });
    }

    const message = siteUrl && !text.includes(siteUrl) ? `${text}\n\n👉 ${siteUrl}` : text;

    if (photoUrl) {
      await callTelegram("sendPhoto", {
        chat_id: channel,
        photo: photoUrl,
        caption: message.slice(0, 1024),
      });
    } else {
      await callTelegram("sendMessage", {
        chat_id: channel,
        text: message.slice(0, 4096),
        link_preview_options: { is_disabled: false },
      });
    }

    return json(res, 200, { ok: true });
  } catch (error) {
    return json(res, 502, { ok: false, error: String(error.message || error) });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Wandora publish service on http://0.0.0.0:${PORT}/api/publish`);
});
