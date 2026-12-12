/**
 * Bazani “nol” holatga keltirish — real Neon’da testni boshidan boshlash uchun.
 *
 *   npm run db:reset                 # nima o‘chirilishini ko‘rsatadi (hech narsa qilmaydi)
 *   npm run db:reset -- --yes        # reels, layklar, izohlar = 0 (operatorlar qoladi)
 *   npm run db:reset -- --yes --all  # operatorlar ham o‘chadi
 *
 * Sxema qayta qo‘llaniladi (idempotent), shuning uchun jadvallar mavjud bo‘lmasa
 * ham ishlaydi. Demo seed qayta yozilmaydi — hamma raqam 0 dan boshlanadi.
 */
import { loadEnv } from "./env.mjs";
import { databaseConfigured, closePool } from "./db.mjs";
import { databaseCounts, resetDatabase } from "./maintenance.mjs";

loadEnv();

const args = process.argv.slice(2);
const confirmed = args.includes("--yes") || args.includes("-y");
const wipeOperators = args.includes("--all");

async function main() {
  if (!databaseConfigured()) {
    console.error(
      "DATABASE_URL yo‘q. `.env` ga Neon (pooled) ulanish satrini yozing."
    );
    process.exit(1);
  }

  const before = await databaseCounts();

  console.log("Hozirgi holat:");
  console.log(
    `  reels: ${before.reels} · layklar: ${before.likes} · izohlar: ${before.comments} · operatorlar: ${before.operators}`
  );

  if (!confirmed) {
    console.log(
      "\nBu buyruq quyidagilarni O‘CHIRADI:\n" +
        "  • barcha reels (klip, layk, izohlar bilan)\n" +
        (wipeOperators ? "  • barcha operatorlar\n" : "  (operatorlar saqlanadi; --all bilan ular ham o‘chadi)\n") +
        "\nTasdiqlash uchun:  npm run db:reset -- --yes" +
        (wipeOperators ? " (operatorlar uchun --all)" : "")
    );
    return;
  }

  const { after } = await resetDatabase({ wipeOperators });
  console.log("\n✓ baza nolga tushirildi:");
  console.log(
    `  reels: ${after.reels} · layklar: ${after.likes} · izohlar: ${after.comments} · operatorlar: ${after.operators}`
  );
  console.log(
    "\nSayt endi bo‘sh holatdan boshlanadi: /reels → “Hozircha reel yo‘q”.\n" +
      "Klip qo‘shish: admin → Operatorlar → “Reel qo‘shish” yoki POST /api/reels."
  );
}

main()
  .catch((error) => {
    console.error("✗ reset xatosi:", error.message);
    process.exitCode = 1;
  })
  .finally(() => closePool());
