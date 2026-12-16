/**
 * Tur takliflari — jamoa guruhidagi maxsus topikdan keladi.
 *
 * Guruh topikiga operator tur e'lonini tashlaydi (rasm yoki video + matn).
 * Bot uni shu jadvalga yozadi, sayt `/tours` sahifasida ko‘rsatadi va
 * Telegram kanaliga nusxalaydi.
 */
import { query } from "./db.mjs";

const CURRENCY_WORDS = /^(so['‘’ʻ`]?m|сўм|sum)$/i;

function normalizeNumber(raw) {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
}

/**
 * Erkin matndan narx, davomiylik va sanani ajratib oladi. Topilmasa — null
 * (saytda faqat mavjud bo‘lgan ma’lumot ko‘rsatiladi).
 */
export function parseOfferText(caption) {
  const text = String(caption || "").trim();
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const title = (lines[0] || "Yangi taklif").replace(/\s+/g, " ").slice(0, 140);

  let price = null;
  const priceMatches = [
    ...text.matchAll(/(\$|€|usd|eur)\s?([\d][\d\s.,]{1,12})/gi),
    ...text.matchAll(/([\d][\d\s.,]{1,12})\s?(\$|€|usd|eur|so['‘’ʻ`]?m|сўм)/gi),
  ];
  for (const match of priceMatches) {
    const first = match[1] || "";
    const isSymbolFirst = /^\$|^€|usd|eur/i.test(first);
    const symbol = isSymbolFirst ? first : match[2] || "";
    const value = normalizeNumber(isSymbolFirst ? match[2] : match[1]);
    if (!value) continue;
    if (CURRENCY_WORDS.test(symbol)) {
      price = `${value.toLocaleString("ru-RU")} so‘m`;
    } else if (/€|eur/i.test(symbol)) {
      price = `€${value.toLocaleString("ru-RU")}`;
    } else {
      price = `$${value.toLocaleString("ru-RU")}`;
    }
    break;
  }

  const durationMatch = text.match(/(\d{1,2})\s*(?:kun|kunga|kunlik|kecha|nights?|ноч)/i);
  const duration = durationMatch ? `${durationMatch[1]} kun` : null;

  const dateMatch =
    text.match(/\d{1,2}\s*[-–—]\s*\d{1,2}[.\-/]\d{1,2}(?:[.\-/]\d{2,4})?/) ||
    text.match(/\d{1,2}[.\-/]\d{1,2}(?:[.\-/]\d{2,4})?/) ||
    text.match(
      /\d{1,2}\s+(?:yanvar|fevral|mart|aprel|may|iyun|iyul|avgust|sentabr|oktabr|noyabr|dekabr)/i
    );
  const dates = dateMatch ? dateMatch[0].replace(/\s+/g, " ").trim() : null;

  return { title, text, price, duration, dates };
}

function mapOffer(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    text: row.body || "",
    price: row.price || null,
    duration: row.duration || null,
    dates: row.dates || null,
    image: row.image || null,
    video: row.video || null,
    status: row.status || "published",
    channelUrl: row.channel_link || null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export async function listOffers(limit = 30) {
  const { rows } = await query(
    `select id, slug, title, body, price, duration, dates, image, video, status,
            channel_link, created_at
       from offers
      where status = 'published'
      order by created_at desc
      limit $1`,
    [Math.min(Math.max(Number(limit) || 30, 1), 100)]
  );
  return rows.map(mapOffer);
}

export async function getOffer(id) {
  const { rows } = await query(
    `select id, slug, title, body, price, duration, dates, image, video, status,
            channel_link, created_at
       from offers where id = $1 limit 1`,
    [id]
  );
  return rows[0] ? mapOffer(rows[0]) : null;
}

export async function offerExists(chatId, messageId) {
  if (!messageId) return false;
  const { rows } = await query(
    `select id from offers
      where telegram_message_id = $2 and coalesce(telegram_chat_id, '') = coalesce($1, '')
      limit 1`,
    [chatId, messageId]
  );
  return Boolean(rows[0]);
}

export async function createOffer({
  title,
  text,
  price = null,
  duration = null,
  dates = null,
  image = null,
  video = null,
  chatId = null,
  messageId = null,
  threadId = null,
  channelLink = null,
}) {
  const id = `offer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const slug = String(title || "offer")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "offer";

  const { rows } = await query(
    `insert into offers
       (id, slug, title, body, price, duration, dates, image, video,
        telegram_chat_id, telegram_message_id, telegram_thread_id, channel_link, created_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, now())
     on conflict do nothing
     returning id`,
    [
      id,
      slug,
      String(title).slice(0, 140),
      String(text || "").slice(0, 4000),
      price,
      duration,
      dates,
      image,
      video,
      chatId,
      messageId,
      threadId,
      channelLink,
    ]
  );

  if (!rows[0]) return null;
  return getOffer(rows[0].id);
}

export async function setOfferChannelMessage(id, channelMessageId) {
  if (!id) return;
  await query("update offers set channel_message_id = $2 where id = $1", [
    id,
    channelMessageId ? String(channelMessageId) : null,
  ]);
}

export async function deleteOffer(id) {
  const { rowCount } = await query("delete from offers where id = $1", [id]);
  return rowCount > 0;
}
