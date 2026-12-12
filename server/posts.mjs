/**
 * Postlar ("Yangiliklar") — botga yoki operator kanaliga tashlangan rasmlar.
 *
 * Video → `reels`, rasm → `posts`. Shu yerda `posts` jadvali bilan ishlash,
 * satrlarni sayt kutadigan ko‘rinishga (camelCase) o‘girish yig‘ilgan.
 */
import { query } from "./db.mjs";

function mapPost(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    body: row.body || "",
    tag: row.tag || "Yangilik",
    image: row.image || null,
    destination: row.destination || null,
    channel: row.channel || null,
    author: row.author || "Wandora Tour",
    operatorId: row.operator_id || null,
    source: row.source || "telegram",
    status: "channel", // botdan tushgan post kanalga ham chiqqan hisoblanadi
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export async function listPosts(limit = 60) {
  const { rows } = await query(
    `select id, slug, title, body, tag, image, destination, channel, author,
            operator_id, source, created_at
       from posts
      order by created_at desc
      limit $1`,
    [Math.min(Math.max(Number(limit) || 60, 1), 200)]
  );
  return rows.map(mapPost);
}

export async function getPost(id) {
  const { rows } = await query(
    `select id, slug, title, body, tag, image, destination, channel, author,
            operator_id, source, created_at
       from posts where id = $1 limit 1`,
    [id]
  );
  return rows[0] ? mapPost(rows[0]) : null;
}

/**
 * Rasm bilan post yaratadi. Telegram’dan kelgan post ikki marta yozilmasligi
 * uchun `telegram_message_id` unikal indeks bilan himoyalangan.
 *
 * @returns {Promise<{post:object|null, duplicate:boolean}>}
 */
export async function createMediaPost({
  title,
  body = "",
  tag = "Yangilik",
  image = null,
  destination = null,
  channel = null,
  author = "Wandora Tour",
  operatorId = null,
  telegramMessageId = null,
  source = "telegram",
}) {
  const cleanTitle = String(title || "").trim().slice(0, 160);
  if (!cleanTitle) throw Object.assign(new Error("title_required"), { status: 400 });

  const slug = String(operatorId || "wandora").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const id = telegramMessageId
    ? `post-${slug}-${telegramMessageId}`
    : `post-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const { rows } = await query(
    `insert into posts
       (id, slug, title, body, tag, image, destination, channel, author,
        operator_id, telegram_message_id, source, created_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, now())
     on conflict do nothing
     returning id`,
    [
      id,
      slug,
      cleanTitle,
      String(body || "").slice(0, 2000),
      String(tag || "Yangilik").slice(0, 40),
      image,
      destination,
      channel,
      String(author || "Wandora Tour").slice(0, 80),
      operatorId,
      telegramMessageId,
      source,
    ]
  );

  if (!rows[0]) return { post: null, duplicate: true };
  return { post: await getPost(rows[0].id), duplicate: false };
}

export async function deletePost(id) {
  const { rowCount } = await query("delete from posts where id = $1", [id]);
  return rowCount > 0;
}
