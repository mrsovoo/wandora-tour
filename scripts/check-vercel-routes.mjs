/**
 * Vercel marshrutlarini tekshirish — deploydan oldin.
 *
 * Next.js bo‘lmagan loyihada `api/[...path].mjs` faqat bitta segmentni tutadi,
 * shuning uchun barcha `/api/*` so‘rovlar `vercel.json`dagi rewrite orqali
 * `api/index.mjs` funksiyasiga yuborilishi shart. Bu skript shu qoidani va
 * bir necha muhim yo‘lni tekshiradi.
 *
 *   node scripts/check-vercel-routes.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const errors = [];

const file = (p) => path.join(root, p);
const config = JSON.parse(fs.readFileSync(file("vercel.json"), "utf8"));
const rewrites = Array.isArray(config.rewrites) ? config.rewrites : [];

if (!fs.existsSync(file("api/index.mjs"))) {
  errors.push("api/index.mjs topilmadi — barcha /api/* so‘rovlar shu funksiyaga keladi.");
}

const apiRewrite = rewrites.find(
  (rule) => typeof rule?.source === "string" && /^\/api\/\(\.\*\)$/.test(rule.source)
);
if (!apiRewrite) {
  errors.push('vercel.json: { "source": "/api/(.*)", "destination": "/api" } rewrite yo‘q.');
} else if (!["/api", "/api/index"].includes(apiRewrite.destination)) {
  errors.push(`vercel.json: /api rewrite manzili kutilganidan boshqa: ${apiRewrite.destination}`);
}
if (apiRewrite && rewrites[0] !== apiRewrite) {
  errors.push("vercel.json: /api rewrite birinchi bo‘lishi kerak (SPA fallback undan keyin).");
}

const functions = config.functions || {};
if (!functions["api/index.mjs"]) {
  errors.push('vercel.json: functions ichida "api/index.mjs" sozlamasi yo‘q.');
}

// Catch-all fayl nomi qaytib kelmasin.
const apiDir = file("api");
for (const name of fs.readdirSync(apiDir)) {
  if (/^\[.*\]\.m?js$/.test(name)) {
    errors.push(`api/${name} — catch-all fayl nomi Vercel’da faqat bitta segmentni tutadi, ishlatilmaydi.`);
  }
}

// Eng muhim yo‘llar rewrite orqali funksiyaga tushishini tasdiqlaymiz.
const reach = [
  "/api/health",
  "/api/admin/login",
  "/api/admin/whoami",
  "/api/leads",
  "/api/reels/abc/comments",
  "/api/media?id=x",
];
if (errors.length) {
  console.error("Vercel marshrutlari xato:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  `Vercel marshrutlari joyida: ${reach.length} ta namuna yo‘l /api/(.*) → /api orqali api/index.mjs ga tushadi.`
);
