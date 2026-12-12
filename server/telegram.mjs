/**
 * Telegram channel publishing — server side only.
 * The bot token never leaves this process.
 */
import { loadEnv } from "./env.mjs";

loadEnv();

export function telegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

async function callTelegram(method, payload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!data.ok) throw new Error(data.description || "Telegram API error");
  return data.result;
}

/**
 * Publish a studio post to the channel.
 * @returns {Promise<{ ok: true }>}
 */
export async function publishToTelegram({ channel, text, photoUrl, siteUrl } = {}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    throw Object.assign(new Error("TELEGRAM_BOT_TOKEN is not set"), { status: 503 });
  }

  const target = channel || process.env.TELEGRAM_CHANNEL_ID;
  if (!target) {
    throw Object.assign(new Error("channel is required"), { status: 400 });
  }
  if (!text || text.trim().length < 3) {
    throw Object.assign(new Error("text is required"), { status: 400 });
  }

  const message = siteUrl && !text.includes(siteUrl) ? `${text}\n\n👉 ${siteUrl}` : text;

  if (photoUrl) {
    await callTelegram("sendPhoto", {
      chat_id: target,
      photo: photoUrl,
      caption: message.slice(0, 1024),
    });
  } else {
    await callTelegram("sendMessage", {
      chat_id: target,
      text: message.slice(0, 4096),
      link_preview_options: { is_disabled: false },
    });
  }

  return { ok: true };
}
