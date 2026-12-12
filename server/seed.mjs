/**
 * Apply db/schema.sql and load the demo reels.
 *
 *   npm run db:seed              # sxema + 8 demo klip (0 layk, 0 izoh)
 *   npm run db:seed -- --demo    # sxema + demo izohlar (taqdimot uchun)
 *
 * Demo reels keep their clips, but counters always come from the tables, so a
 * fresh Neon database shows 0 likes and 0 comments until real people act.
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnv } from "./env.mjs";
import { databaseConfigured, query, closePool } from "./db.mjs";
import { reels } from "../src/data/reels.js";
import { reelComments } from "../src/data/reelComments.js";

loadEnv();

const withDemo = process.argv.includes("--demo");

async function main() {
  if (!databaseConfigured()) {
    console.error(
      "DATABASE_URL yo‘q. .env ga Neon ulanish satrini qo‘shing:\n" +
        "  DATABASE_URL=postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require"
    );
    process.exit(1);
  }

  const schema = fs.readFileSync(path.resolve(process.cwd(), "db/schema.sql"), "utf8");
  await query(schema);
  console.log("✓ sxema qo‘llanildi (reels, reel_likes, reel_comments)");

  let inserted = 0;
  for (const [index, reel] of reels.entries()) {
    // Staggered timestamps keep the curated order in a `created_at desc` feed;
    // a newly published reel still lands on top.
    const { rowCount } = await query(
      `insert into reels (id, slug, title, caption, image, video, position, author, place, duration, created_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now() - ($11 || ' minutes')::interval)
       on conflict (id) do nothing`,
      [
        reel.id,
        reel.slug,
        reel.title,
        reel.caption,
        reel.image,
        reel.video || null,
        reel.position || "50% 50%",
        reel.author,
        reel.place,
        reel.duration,
        index,
      ]
    );
    inserted += rowCount;
  }
  console.log(`✓ ${reels.length} demo reel: ${inserted} yangi, ${reels.length - inserted} allaqachon bor`);

  if (withDemo) {
    let comments = 0;
    for (const [reelId, list] of Object.entries(reelComments)) {
      for (const [index, comment] of list.entries()) {
        await query(
          `insert into reel_comments (reel_id, name, body, session_id, created_at)
           values ($1, $2, $3, $4, now() - ($5 || ' hours')::interval)`,
          [reelId, comment.name, comment.text, "seed", index + 1]
        );
        comments += 1;
      }
    }
    console.log(`✓ demo rejim: ${comments} ta izoh qo‘shildi (--demo)`);
  }

  const { rows } = await query(
    `select
       (select count(*)::int from reels) as reels,
       (select count(*)::int from reel_likes) as likes,
       (select count(*)::int from reel_comments) as comments`
  );
  console.log(
    `✓ bazada: ${rows[0].reels} reel, ${rows[0].likes} layk, ${rows[0].comments} izoh`
  );
}

main()
  .catch((error) => {
    console.error("✗ seed xatosi:", error.message);
    process.exitCode = 1;
  })
  .finally(() => closePool());
