/**
 * Sxemani o‘z-o‘zidan qo‘llash.
 *
 * Neon bazasi bo‘sh bo‘lsa (jadvallar yo‘q) birinchi API so‘rovi shu yerni
 * chaqiradi va `db/schema.sql` ni bajaradi — natijada sayt hech qanday qo‘lda
 * buyruqsiz ishlay boshlaydi. Sxema idempotent, shuning uchun xavfsiz.
 */
import { databaseConfigured, query } from "./db.mjs";
import { schemaSql } from "./schema-sql.mjs";

let ready = null;

export function ensureSchema() {
  if (!databaseConfigured()) return Promise.resolve(false);
  if (!ready) {
    ready = query(schemaSql)
      .then(() => true)
      .catch((error) => {
        ready = null;
        console.error("[schema]", error.message || error);
        return false;
      });
  }
  return ready;
}
