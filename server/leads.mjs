/**
 * Lidlar — sayt formasi va tashqi «lid» botlaridan keladigan so‘rovlar.
 *
 * Maqsad: botlar (Telegram lid-botlar, reklama formalari) yuborgan kontaktlar
 * to‘g‘ridan-to‘g‘ri **admin panelga** tushadi — hech narsa qo‘lda ko‘chirilmaydi.
 *
 * Oqim:
 *   bot/webhook  ──POST /api/leads──▶  leads jadvali  ──GET /api/leads──▶  admin panel
 */
import { query } from "./db.mjs";

const STATUSES = ["new", "contacted", "won", "lost"];

function clean(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

/** Telefon: faqat raqamlar va boshidagi +; bo‘sh bo‘lsa null. */
export function normalizePhone(raw) {
  const digits = String(raw ?? "").replace(/[^\d]/g, "");
  if (!digits) return null;
  return digits.length >= 7 ? digits : null;
}

function mapLead(row) {
  return {
    id: row.public_id || String(row.id),
    name: row.name || "",
    phone: row.phone || "",
    username: row.username || null,
    source: row.source || "site",
    interest: row.interest || null,
    message: row.message || null,
    budget: row.budget || null,
    meta: row.meta || null,
    status: row.status || "new",
    owner: row.owner || null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

function publicId() {
  return `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Lidni saqlaydi. Bir xil telefon 24 soat ichida takror kelsa — yangi qator
 * yaratmaydi (spam), mavjudini yangilaydi va `duplicate: true` qaytaradi.
 */
export async function createLead({
  name,
  phone,
  username,
  source = "site",
  interest,
  message,
  budget,
  meta = null,
} = {}) {
  const phoneDigits = normalizePhone(phone);
  const cleanName = clean(name, 120);

  if (!phoneDigits && !clean(username)) {
    return { ok: false, error: "phone_or_username_required" };
  }

  if (phoneDigits) {
    const { rows: existing } = await query(
      `select id, public_id, name, phone, username, source, interest, message, budget, meta,
              status, owner, created_at, updated_at
         from leads
        where phone = $1
          and created_at > now() - interval '24 hours'
        order by created_at desc
        limit 1`,
      [phoneDigits]
    );
    if (existing[0]) {
      const { rows } = await query(
        // Takroriy murojaat: eski ma’lumot yo‘qolmaydi, izoh esa ustiga qo‘shiladi.
        `update leads
            set name = coalesce(nullif($2::text, ''), name),
                message = case
                  when $3::text is null then message
                  when message is null or message = '' then $3::text
                  when position($3::text in message) > 0 then message
                  else message || ' · ' || $3::text
                end,
                interest = coalesce($4, interest),
                username = coalesce($5, username),
                updated_at = now()
          where id = $1
          returning public_id, name, phone, username, source, interest, message, budget, meta,
                    status, owner, created_at, updated_at`,
        [
          existing[0].id,
          cleanName,
          clean(message, 2000) || null,
          clean(interest, 160) || null,
          clean(username, 64) || null,
        ]
      );
      return { ok: true, duplicate: true, lead: mapLead(rows[0]) };
    }
  }

  const { rows } = await query(
    `insert into leads
       (public_id, name, phone, username, source, interest, message, budget, meta)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     returning public_id, name, phone, username, source, interest, message, budget, meta,
               status, owner, created_at, updated_at`,
    [
      publicId(),
      cleanName,
      phoneDigits,
      clean(username, 64) || null,
      clean(source, 60) || "site",
      clean(interest, 160) || null,
      clean(message, 2000) || null,
      clean(budget, 60) || null,
      meta ? JSON.stringify(meta) : null,
    ]
  );

  return { ok: true, duplicate: false, lead: mapLead(rows[0]) };
}

/** Admin panel ro‘yxati: eng yangi birinchi, holat va matn bo‘yicha filtr. */
export async function listLeads({ limit = 100, status = "", q = "" } = {}) {
  const params = [];
  const where = [];

  if (STATUSES.includes(status)) {
    params.push(status);
    where.push(`status = $${params.length}`);
  }
  if (q) {
    params.push(`%${String(q).toLowerCase()}%`);
    where.push(
      `(lower(name) like $${params.length} or phone like $${params.length} or
        lower(coalesce(username, '')) like $${params.length} or
        lower(coalesce(interest, '')) like $${params.length} or
        lower(coalesce(message, '')) like $${params.length})`
    );
  }

  params.push(Math.min(Math.max(Number(limit) || 100, 1), 500));
  const { rows } = await query(
    `select public_id, name, phone, username, source, interest, message, budget, meta,
            status, owner, created_at, updated_at
       from leads
       ${where.length ? `where ${where.join(" and ")}` : ""}
      order by created_at desc
      limit $${params.length}`,
    params
  );

  const { rows: counts } = await query(
    `select status, count(*)::int as total from leads group by status`
  );

  const byStatus = Object.fromEntries(STATUSES.map((key) => [key, 0]));
  for (const row of counts) byStatus[row.status] = row.total;
  byStatus.all = counts.reduce((sum, row) => sum + row.total, 0);

  return { leads: rows.map(mapLead), counts: byStatus };
}

/** Holatni yangilash (yangi → bog‘landi → sotildi / yo‘qotildi). */
export async function updateLeadStatus(id, status, owner = null) {
  if (!STATUSES.includes(status)) return { ok: false, error: "invalid_status" };
  const { rows } = await query(
    `update leads
        set status = $2,
            owner = coalesce($3, owner),
            updated_at = now()
      where public_id = $1 or id::text = $1
      returning public_id, name, phone, username, source, interest, message, budget,
                status, owner, created_at, updated_at`,
    [String(id), status, owner ? clean(owner, 80) : null]
  );
  return rows[0] ? { ok: true, lead: mapLead(rows[0]) } : { ok: false, error: "not_found" };
}

export async function deleteLead(id) {
  const { rowCount } = await query(
    "delete from leads where public_id = $1 or id::text = $1",
    [String(id)]
  );
  return rowCount > 0;
}

export { STATUSES as LEAD_STATUSES };

/** Bot sozlamasi (key/value). Xato bo‘lsa null — bot ishini buzmaydi. */
export async function getSetting(key) {
  try {
    const { rows } = await query("select value from bot_settings where key = $1", [key]);
    return rows[0]?.value ?? null;
  } catch {
    return null;
  }
}

export async function setSetting(key, value) {
  await query(
    `insert into bot_settings (key, value) values ($1, $2)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, String(value)]
  );
}

/** Lidlar manbai bo‘lgan Telegram chat (`env` yoki bot sozlamasi). */
export async function leadsChatTarget() {
  const fromEnv = String(process.env.TELEGRAM_LEADS_CHAT_ID || "").trim();
  if (fromEnv) return fromEnv;
  return (await getSetting("leads_chat")) || null;
}

const PHONE_RE = /(?:\+?\d[\d\s\-().]{7,}\d)/;
const USERNAME_RE = /@([A-Za-z0-9_]{4,32})/;

/**
 * Telegram xabaridan lidni ajratib oladi.
 * Misol: "Ali Valiyev\n+998 90 123 45 67\n@ali_v\nTurkiya, 2 kishi"
 */
export function parseLeadMessage(text = "") {
  const raw = String(text || "").replace(/\r/g, "").trim();
  if (!raw) return null;

  const phoneMatch = raw.match(PHONE_RE);
  const phone = normalizePhone(phoneMatch?.[0]);
  const username = raw.match(USERNAME_RE)?.[1] || null;

  let rest = raw;
  if (phoneMatch) rest = rest.replace(phoneMatch[0], " ");
  if (username) rest = rest.replace(`@${username}`, " ");

  const lines = rest
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  // Birinchi qator faqat harflardan iborat bo‘lsa — ism sifatida olamiz.
  let name = "";
  if (lines[0] && /^[^\d]{2,60}$/.test(lines[0]) && lines[0].split(/\s+/).length <= 4) {
    name = lines[0].replace(/[^\p{L}\s'’`.-]/gu, "").trim();
    lines.shift();
  }

  // "Aloqa:", "Tel:", "Ism:" kabi yorliqlar ism emas.
  const STOP = new Set(["aloqa", "tel", "telefon", "telefon raqam", "ism", "kontakt", "lid", "lida", "murojaat"]);
  if (name && STOP.has(name.toLowerCase())) name = "";

  const message = lines.join(" · ").replace(/\s+/g, " ").trim().slice(0, 2000);

  if (!phone && !username) return null;
  return { name, phone, username, message: message || null };
}
