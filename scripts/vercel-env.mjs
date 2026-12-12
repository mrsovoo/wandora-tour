#!/usr/bin/env node
/**
 * `vercel.env` faylidagi qiymatlarni Vercel loyihasiga yuklaydi.
 *
 *   cp vercel.env.example vercel.env     # qiymatlarni to‘ldiring
 *   npm run vercel:env                   # production + preview + development
 *   npm run vercel:env -- --dry          # faqat ro‘yxatni ko‘rsatadi
 *
 * Vercel CLI login qilingan bo‘lishi kerak: `npx vercel login`
 * va loyiha papkasi bog‘langan bo‘lishi kerak: `npx vercel link`.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const dry = args.includes("--dry") || args.includes("-n");
const fileArg = args.find((arg) => !arg.startsWith("-"));
const file = path.resolve(process.cwd(), fileArg || "vercel.env");

if (!fs.existsSync(file)) {
  console.error(
    `✗ ${path.relative(process.cwd(), file)} topilmadi.\n` +
      `  cp vercel.env.example vercel.env  → qiymatlarni to‘ldiring → npm run vercel:env`
  );
  process.exit(1);
}

const entries = [];
for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const eq = line.indexOf("=");
  if (eq < 1) continue;
  const key = line.slice(0, eq).trim();
  let value = line.slice(eq + 1).trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  if (!value) continue;
  entries.push({ key, value });
}

if (entries.length === 0) {
  console.error("✗ Faylda to‘ldirilgan qiymat yo‘q (bo‘sh qatorlar o‘tkazib yuboriladi).");
  process.exit(1);
}

const REQUIRED = ["DATABASE_URL", "TELEGRAM_BOT_TOKEN", "TELEGRAM_WEBHOOK_SECRET", "PUBLIC_API_URL"];
const placeholders = entries.filter((entry) => /REPLACE_ME|CHANGE_ME|your[-_]?token/i.test(entry.value));
const blocking = placeholders.filter((entry) => REQUIRED.includes(entry.key));
const optional = placeholders.filter((entry) => !REQUIRED.includes(entry.key));
const missing = REQUIRED.filter(
  (key) => !entries.some((entry) => entry.key === key && !placeholders.includes(entry))
);

if (blocking.length) {
  console.warn("\n⚠ To‘ldirilishi shart (REPLACE_ME):");
  blocking.forEach((entry) => console.warn(`  • ${entry.key}`));
}
if (missing.length) {
  console.warn(`\n⚠ Majburiy, lekin bo‘sh: ${missing.join(", ")}`);
}
if (optional.length) {
  console.warn(
    "\nℹ Ixtiyoriy, hozircha o‘tkazib yuboriladi: " +
      optional.map((entry) => entry.key).join(", ")
  );
}

const targets = ["production", "preview", "development"];

console.log(`Vercel env → ${entries.filter((entry) => !placeholders.includes(entry)).length} o‘zgaruvchi × ${targets.length} muhit`);
for (const { key, value } of entries) {
  const masked =
    value.length > 8 ? `${value.slice(0, 3)}…${value.slice(-2)} (${value.length})` : "•••";
  console.log(`  • ${key.padEnd(26)} ${masked}`);
}

if (dry) {
  console.log("\n--dry: hech narsa yuborilmadi.");
  if (blocking.length || missing.length) {
    console.log("  Avval yuqoridagi qiymatlarni to‘ldiring, keyin `npm run vercel:env`.");
  }
  process.exit(0);
}

if (blocking.length || missing.length) {
  console.error(
    "\n✗ Majburiy qiymatlar to‘ldirilmagan — Vercel’ga hech narsa yuborilmadi.\n" +
      "  REPLACE_ME larni almashtiring va qayta urinib ko‘ring (yoki `--dry` bilan tekshiring)."
  );
  process.exit(1);
}

const pushable = entries.filter((entry) => !placeholders.includes(entry));

function run(cmd, cmdArgs, input) {
  return spawnSync(cmd, cmdArgs, {
    input,
    encoding: "utf8",
    env: process.env,
  });
}

const probe = run("vercel", ["--version"]);
const useNpx = probe.status !== 0;
if (useNpx) {
  console.log("\nvercel CLI topilmadi — `npx vercel` ishlatiladi (birinchi marta sekinroq).");
}
const base = useNpx ? ["--yes", "vercel"] : [];

let failed = 0;
for (const { key, value } of pushable) {
  for (const target of targets) {
    const result = run("npx", [...base, "env", "add", key, target, "--force", "--yes"], value);
    if (result.status !== 0) {
      failed += 1;
      console.error(
        `  ✗ ${key} (${target}) — ${String(result.stderr || result.stdout || "").trim().split("\n").slice(-1)[0] || "xato"}`
      );
    }
  }
  if (failed === 0) console.log(`  ✓ ${key}`);
}

if (failed) {
  console.error(
    `\n✗ ${failed} ta yozuvda xato. ` +
      "`npx vercel login` va `npx vercel link` holatini tekshiring, keyin qayta urinib ko‘ring."
  );
  process.exit(1);
}

console.log(
  "\n✓ Hammasi qo‘shildi. Productionga chiqarish: `npx vercel --prod`\n" +
    "  Eslatma: VITE_* qiymatlar build vaqtida olinadi — o‘zgartirsangiz qayta deploy qiling."
);
