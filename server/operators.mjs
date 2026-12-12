/**
 * Tur operatorlari — har biri o‘z Telegram kanaliga ega.
 * Kanalga tashlangan video shu operator nomi bilan reelsga tushadi.
 */
import { query } from "./db.mjs";

function normalizeChannel(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return null;
  const withoutLink = raw.replace(/^https?:\/\/(t\.me|telegram\.me)\//, "");
  const handle = withoutLink.replace(/^@/, "").replace(/[^a-z0-9_]/g, "").slice(0, 64);
  return handle ? `@${handle}` : null;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

export function mapOperator(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    channel: row.channel || null,
    chatId: row.chat_id || null,
    place: row.place || "",
    site: row.site || null,
    logo: row.logo || null,
    verified: Boolean(row.verified),
    createdAt: row.created_at,
    reelCount: Number(row.reel_count || row.reelCount || 0),
    lastReelAt: row.last_reel_at || null,
  };
}

export async function listOperators() {
  const { rows } = await query(
    `select o.*,
       (select count(*)::int from reels r where r.operator_id = o.id) as reel_count,
       (select max(r.created_at) from reels r where r.operator_id = o.id) as last_reel_at
     from operators o
     order by o.created_at asc, o.name`
  );
  return rows.map(mapOperator);
}

export async function getOperator(id) {
  const { rows } = await query(
    `select o.*,
       (select count(*)::int from reels r where r.operator_id = o.id) as reel_count
     from operators o where o.id = $1`,
    [id]
  );
  return rows[0] ? mapOperator(rows[0]) : null;
}

export async function createOperator(input = {}) {
  const name = String(input.name || "").trim().slice(0, 80);
  if (name.length < 2) {
    throw Object.assign(new Error("name is required"), { status: 400 });
  }

  const channel = normalizeChannel(input.channel);
  const chatId = String(input.chatId || "").trim().slice(0, 32) || null;
  if (!channel && !chatId) {
    throw Object.assign(new Error("channel yoki chatId kerak"), { status: 400 });
  }

  const slug = slugify(input.slug || name) || "operator";
  const id = `op-${slug}-${Date.now().toString(36)}`;

  const { rows } = await query(
    `insert into operators (id, name, slug, channel, chat_id, place, site, logo, verified)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     returning *`,
    [
      id,
      name,
      slug,
      channel,
      chatId,
      String(input.place || "").slice(0, 80),
      String(input.site || "").slice(0, 200) || null,
      String(input.logo || "").slice(0, 300) || null,
      input.verified === false ? false : true,
    ]
  );
  return mapOperator(rows[0]);
}

export async function removeOperator(id) {
  const { rowCount } = await query(`delete from operators where id = $1`, [id]);
  return rowCount > 0;
}

/** Kanal postining egasini topish: @username yoki chat id bo‘yicha. */
export async function findOperatorForChat(chat = {}) {
  const username = normalizeChannel(chat.username);
  const chatId = chat.id ? String(chat.id) : null;

  if (username) {
    const { rows } = await query(
      `select * from operators where lower(channel) = $1 limit 1`,
      [username]
    );
    if (rows[0]) return mapOperator(rows[0]);
  }
  if (chatId) {
    const { rows } = await query(
      `select * from operators where chat_id = $1 limit 1`,
      [chatId]
    );
    if (rows[0]) return mapOperator(rows[0]);
  }
  return null;
}

/**
 * Botga (shaxsiy chatga) tashlangan fayllar uchun javobgar operator.
 * `DEFAULT_OPERATOR_CHANNEL` / `DEFAULT_OPERATOR_SLUG` berilgan bo‘lsa — o‘sha,
 * aks holda eng birinchi qo‘shilgan operator. Hech kim bo‘lmasa null.
 */
export async function defaultOperator() {
  const wanted = String(
    process.env.DEFAULT_OPERATOR_CHANNEL || process.env.DEFAULT_OPERATOR_SLUG || ""
  )
    .trim()
    .toLowerCase();
  if (wanted) {
    const handle = wanted.startsWith("@") ? wanted : `@${wanted}`;
    const slug = wanted.replace(/^@/, "");
    const { rows } = await query(
      `select * from operators
        where lower(coalesce(channel, '')) in ($1, $2) or lower(slug) = $2
        limit 1`,
      [handle, slug]
    );
    if (rows[0]) return mapOperator(rows[0]);
  }
  const { rows } = await query(
    `select * from operators order by created_at asc limit 1`
  );
  return rows[0] ? mapOperator(rows[0]) : null;
}
