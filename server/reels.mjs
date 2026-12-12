/**
 * Reels data access. Every count is derived from the tables, so a freshly
 * published reel starts at 0 likes / 0 comments — no demo numbers in Neon mode.
 */
import { query } from "./db.mjs";

const REEL_FIELDS = `
  r.id, r.slug, r.title, r.caption, r.image, r.video, r.position,
  r.author, r.place, r.duration, r.created_at, r.source, r.channel_handle,
  o.id as operator_id, o.name as operator_name, o.slug as operator_slug,
  o.channel as operator_channel, o.site as operator_site,
  o.verified as operator_verified,
  (select count(*)::int from reel_likes l where l.reel_id = r.id) as likes,
  (select count(*)::int from reel_comments c where c.reel_id = r.id) as comment_count,
  exists (
    select 1 from reel_likes l2
    where l2.reel_id = r.id and l2.session_id = $1
  ) as liked
`;

const REEL_FROM = `from reels r left join operators o on o.id = r.operator_id`;

export function mapReel(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    caption: row.caption || "",
    image: row.image || null,
    video: row.video || null,
    position: row.position || "50% 50%",
    author: row.author,
    place: row.place || "",
    duration: row.duration || "",
    likes: Number(row.likes || 0),
    commentCount: Number(row.comment_count || 0),
    liked: Boolean(row.liked),
    createdAt: row.created_at,
    source: row.source || "manual",
    authorChannel: row.operator_channel || row.channel_handle || null,
    authorVerified: Boolean(row.operator_verified),
    operator: row.operator_id
      ? {
          id: row.operator_id,
          name: row.operator_name,
          slug: row.operator_slug,
          channel: row.operator_channel,
          site: row.operator_site || null,
          verified: Boolean(row.operator_verified),
        }
      : null,
  };
}

export async function listReels(sessionId = "") {
  const { rows } = await query(
    `select ${REEL_FIELDS}
       ${REEL_FROM}
      where r.visibility = 'public'
      order by r.created_at desc, r.id
      limit 100`,
    [sessionId]
  );
  return rows.map(mapReel);
}

export async function getReel(id, sessionId = "") {
  const { rows } = await query(
    `select ${REEL_FIELDS} ${REEL_FROM} where r.id = $2 limit 1`,
    [sessionId, id]
  );
  return rows[0] ? mapReel(rows[0]) : null;
}

export async function setLike(id, sessionId, liked) {
  if (liked) {
    await query(
      `insert into reel_likes (reel_id, session_id) values ($1, $2)
       on conflict (reel_id, session_id) do nothing`,
      [id, sessionId]
    );
  } else {
    await query(`delete from reel_likes where reel_id = $1 and session_id = $2`, [
      id,
      sessionId,
    ]);
  }

  const { rows } = await query(
    `select
       (select count(*)::int from reel_likes where reel_id = $1) as likes,
       exists (select 1 from reel_likes where reel_id = $1 and session_id = $2) as liked`,
    [id, sessionId]
  );
  return { likes: Number(rows[0].likes || 0), liked: Boolean(rows[0].liked) };
}

export async function listComments(id, limit = 100) {
  const { rows } = await query(
    `select id, name, body, created_at
       from reel_comments
      where reel_id = $1
      order by created_at asc, id asc
      limit $2`,
    [id, Math.min(Math.max(limit, 1), 200)]
  );
  return rows.map((row) => ({
    id: String(row.id),
    name: row.name,
    text: row.body,
    createdAt: row.created_at,
  }));
}

export async function addComment(id, { name, text, sessionId = null }) {
  const { rows } = await query(
    `insert into reel_comments (reel_id, name, body, session_id)
     values ($1, $2, $3, $4)
     returning id, name, body, created_at`,
    [id, name, text, sessionId]
  );
  const created = {
    id: String(rows[0].id),
    name: rows[0].name,
    text: rows[0].body,
    createdAt: rows[0].created_at,
  };
  const { rows: countRows } = await query(
    `select count(*)::int as count from reel_comments where reel_id = $1`,
    [id]
  );
  return { comment: created, commentCount: Number(countRows[0].count || 0) };
}

export async function deleteReel(id) {
  const { rowCount } = await query(`delete from reels where id = $1`, [id]);
  return rowCount > 0;
}

export async function commentCount(id) {
  const { rows } = await query(
    `select count(*)::int as count from reel_comments where reel_id = $1`,
    [id]
  );
  return Number(rows[0].count || 0);
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function safeUrl(value) {
  const url = String(value || "").trim();
  if (!url) return null;
  if (url.startsWith("/") || /^https?:\/\//i.test(url)) return url.slice(0, 500);
  return null;
}

/** Publish a reel from the studio. Counters start at zero by design. */
export async function createReel(input = {}) {
  const title = String(input.title || "").trim().slice(0, 120);
  const image = safeUrl(input.image);
  const author = String(input.author || "Wandora Tour").trim().slice(0, 80);
  const slug = slugify(input.slug || input.title) || "reel";
  if (title.length < 2) throw Object.assign(new Error("title is required"), { status: 400 });
  if (!image) throw Object.assign(new Error("image is required"), { status: 400 });

  const id =
    String(input.id || "").trim().replace(/[^a-z0-9-]/gi, "").slice(0, 60) ||
    `reel-${slug}-${Date.now().toString(36)}`;

  const { rows } = await query(
    `insert into reels (id, slug, title, caption, image, video, position, author, place, duration, operator_id, source)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'studio')
     on conflict (id) do nothing
     returning id`,
    [
      id,
      slug,
      title,
      String(input.caption || "").slice(0, 600),
      image,
      safeUrl(input.video),
      String(input.position || "50% 50%").slice(0, 40),
      author,
      String(input.place || "").slice(0, 80),
      String(input.duration || "").slice(0, 12),
      input.operatorId || null,
    ]
  );

  if (!rows[0]) throw Object.assign(new Error("reel id already exists"), { status: 409 });
  return getReel(rows[0].id, input.sessionId || "");
}
