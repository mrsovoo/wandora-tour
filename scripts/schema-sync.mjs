/**
 * `db/schema.sql` → `server/schema-sql.mjs` (Vercel funksiyasi uchun).
 *
 *   npm run schema:sync
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sql = fs.readFileSync(path.join(root, "db/schema.sql"), "utf8");
const escaped = sql.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

const out = `/**
 * \`db/schema.sql\` ning nusxasi (JS modul) — Vercel funksiyasi fayl tizimidan
 * o‘qiy olmaydi, shuning uchun sxema import qilinadi.
 *
 *   npm run schema:sync   # db/schema.sql o‘zgargach qayta yaratish
 */
export const schemaSql = \`${escaped}\`;

export default schemaSql;
`;

fs.writeFileSync(path.join(root, "server/schema-sql.mjs"), out);
console.log("✓ server/schema-sql.mjs yangilandi");
