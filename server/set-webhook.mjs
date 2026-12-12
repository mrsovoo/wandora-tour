/**
 * Telegram webhook’ni bir marta ro‘yxatdan o‘tkazish.
 *
 *   PUBLIC_API_URL=https://api.wandoratour.uz npm run telegram:webhook
 *   npm run telegram:webhook -- https://api.wandoratour.uz/api/telegram/webhook
 *
 * Talab: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET va HTTPS manzil.
 */
import { loadEnv } from "./env.mjs";
import { registerWebhook } from "./telegram-ingest.mjs";

loadEnv();

const base = (process.env.PUBLIC_API_URL || "").replace(/\/+$/, "");
const url = process.argv[2] || (base ? `${base}/api/telegram/webhook` : "");

if (!url) {
  console.error(
    "Webhook manzili kerak:\n" +
      "  PUBLIC_API_URL=https://api.domen.uz npm run telegram:webhook\n" +
      "  yoki: npm run telegram:webhook -- https://api.domen.uz/api/telegram/webhook"
  );
  process.exit(1);
}

try {
  const result = await registerWebhook(url);
  console.log(`✓ webhook o‘rnatildi: ${url}`);
  console.log(`  Telegram: ${result?.description || "ok"}`);
} catch (error) {
  console.error("✗ webhook xatosi:", error.message);
  process.exitCode = 1;
}
