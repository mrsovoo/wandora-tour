/**
 * Kanal posti → reels.
 *
 * Operator o‘z Telegram kanaliga video tashlaydi, bot esa shu kanalda
 * administrator bo‘ladi. Telegram webhook orqali `channel_post` keladi:
 *
 *   1. kanal egasi `operators` jadvalida bormi — tekshiriladi;
 *   2. video Bot API orqali yuklab olinadi (getFile → /file/bot...);
 *   3. fayl MEDIA_DIR ga saqlanadi, saytda `/media/reels/<fayl>` bo‘ladi;
 *   4. reels qatoriga operator nomi bilan yoziladi — layk va izoh 0 dan.
 *
 * Fayl server diskida turadi, shuning uchun API doimiy diskli hostingda
 * ishlashi kerak (yoki MEDIA_DIR ni ulangan volume’ga ko‘rsating).
 */
import { createHash } from "node:crypto";
import { findOperatorForChat, defaultOperator } from "./operators.mjs";
import { mediaDriver, mediaHint, mediaReady, storeMedia } from "./media.mjs";
import { getReel } from "./reels.mjs";
import { createMediaPost } from "./posts.mjs";
import { createOffer, offerExists, setOfferChannelMessage, parseOfferText } from "./offers.mjs";
import { query } from "./db.mjs";
import { createLead, getSetting, parseLeadMessage, setSetting } from "./leads.mjs";

const API_BASE = () => (process.env.TELEGRAM_API_BASE || "https://api.telegram.org").replace(/\/+$/, "");
const FILE_BASE = () => (process.env.TELEGRAM_FILE_BASE || `${API_BASE()}/file`).replace(/\/+$/, "");
const TOKEN = () => process.env.TELEGRAM_BOT_TOKEN || "";
const MAX_BYTES = () => Number(process.env.MAX_VIDEO_MB || 20) * 1024 * 1024;

function pickVideo(message = {}) {
  if (message.video) return message.video;
  if (message.animation) return message.animation;
  if (message.document && /^video\//.test(message.document.mime_type || "")) {
    return message.document;
  }
  return null;
}

/** Rasm: `photo` (eng katta o‘lcham) yoki rasm turidagi `document`. */
function pickPhoto(message = {}) {
  if (Array.isArray(message.photo) && message.photo.length) {
    return message.photo[message.photo.length - 1];
  }
  if (message.document && /^image\//.test(message.document.mime_type || "")) {
    return message.document;
  }
  return null;
}

/**
 * Kanal posti bo'lsa `@username`, aks holda `null`.
 * Shaxsiy chatdagi `chat.username` — bu odamning shaxsiy profili, uni hech qachon
 * reels/post atributsiyasiga qo'shmaymiz.
 */
function resolveChannelHandle(message = {}) {
  const type = message.chat?.type;
  if (type !== "channel" && type !== "supergroup") return null;
  const raw = String(message.chat?.username || "").trim().replace(/^@/, "");
  return raw ? `@${raw}` : null;
}

/**
 * Botga yuklash huquqi bor Telegram akkauntlar (`TELEGRAM_ADMIN_IDS`,
 * vergul yoki bo'sh joy bilan ajratilgan raqamlar). Ro'yxat bo'sh bo'lsa
 * cheklov qo'llanmaydi (lokal ishlab chiqish uchun).
 */
export function adminIds() {
  return String(process.env.TELEGRAM_ADMIN_IDS || "")
    .split(/[,\s]+/)
    .map((value) => value.trim())
    .filter(Boolean);
}

/** true — ruxsat, false — yo'q, null — ro'yxat sozlanmagan. */
function adminAllowed(userId) {
  const ids = adminIds();
  if (!ids.length) return null;
  return ids.includes(String(userId ?? ""));
}

/** Begona odamga ko'rsatiladigan qisqa matn (admin yo'riqnomasi emas). */
function guestText() {
  return [
    "<b>Wandora Tour</b>",
    "",
    "Bu bot sayt uchun operator kontenti qabul qiladi.",
    "Yuklash huquqi faqat operatorlarga beriladi.",
    "",
    `Sayt: ${SITE_URL()}`,
  ].join("\n");
}

function firstLine(text, fallback, max = 80) {
  const line = String(text || "")
    .split(/\r?\n/)
    .map((part) => part.trim())
    .find(Boolean);
  const clean = (line || "").replace(/\s+/g, " ").slice(0, max);
  return clean || fallback;
}

function formatDuration(seconds) {
  const total = Number(seconds || 0);
  if (!total) return "";
  const m = Math.floor(total / 60);
  const s = Math.round(total % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function extensionFor(filePath, fallback = ".mp4") {
  const match = String(filePath || "").match(/\.([a-z0-9]{2,4})$/i);
  return match ? `.${match[1].toLowerCase()}` : fallback;
}

async function callTelegram(method, params = {}) {
  const token = TOKEN();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  const url = `${API_BASE()}/bot${token}/${method}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await response.json();
  if (!data.ok) throw new Error(data.description || `Telegram ${method} failed`);
  return data.result;
}

async function downloadFile(filePath) {
  const token = TOKEN();
  const response = await fetch(`${FILE_BASE()}/bot${token}/${filePath}`);
  if (!response.ok) throw new Error(`file download failed: HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > MAX_BYTES()) {
    throw Object.assign(new Error("video_too_large"), { status: 413 });
  }
  return buffer;
}

/**
 * Telegram `secret_token` faqat A-Z a-z 0-9 _ - belgilarini qabul qiladi.
 * Env’dagi qiymat boshqa belgilarda bo‘lsa, deterministik ravishda tozalanadi —
 * shu bilan webhook ham, tekshiruv ham bir xil qiymatdan foydalanadi.
 */
export function webhookSecret() {
  const raw = String(process.env.TELEGRAM_WEBHOOK_SECRET || "");
  if (!raw) return "";
  const clean = raw.replace(/[^A-Za-z0-9_-]/g, "");
  if (clean.length >= 8) return clean.slice(0, 256);
  return createHash("sha256").update(raw).digest("hex").slice(0, 32);
}

export function ingestConfigured() {
  return Boolean(TOKEN() && process.env.TELEGRAM_WEBHOOK_SECRET);
}

export function ingestStorage() {
  return mediaDriver();
}

export function ingestStorageReady() {
  return mediaReady();
}

export function ingestStorageHint() {
  return mediaHint();
}

export function webhookUrlHint(origin) {
  const base = (process.env.PUBLIC_API_URL || origin || "").replace(/\/+$/, "");
  return base ? `${base}/api/telegram` : null;
}

const SITE_URL = () =>
  (process.env.PUBLIC_API_URL || "https://wandora-tour.vercel.app").replace(/\/+$/, "");

/** Chatga oddiy matn yuboradi (xato bo‘lsa jim o‘tadi). */
async function replyTo(chatId, text, options = {}) {
  if (!chatId) return false;
  try {
    await callTelegram("sendMessage", {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(options.threadId ? { message_thread_id: Number(options.threadId) } : {}),
    });
    return true;
  } catch (error) {
    console.warn("[telegram-ingest] sendMessage:", error.message || error);
    return false;
  }
}

/** Fayl juda katta bo‘lsa — chatga tushunarli izoh (jim qolmaymiz). */
/**
 * `/start` — uzun matn emas, Mini App tugmasi.
 * `web_app` qo'llab-quvvatlanmasa (masalan, domen BotFather'da tasdiqlanmagan),
 * oddiy havola tugmasi bilan qayta yuboriladi — foydalanuvchi hech qachon
 * bo'sh javob olmaydi.
 */
async function sendStartCard(chatId) {
  if (!chatId) return false;
  const url = SITE_URL();
  const text = "🚀 <b>Wandora Tour</b>";
  try {
    await callTelegram("sendMessage", {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      reply_markup: {
        inline_keyboard: [
          [{ text: "Boshlash", web_app: { url } }],
          [{ text: "Saytni brauzerda ochish", url }],
        ],
      },
    });
    return true;
  } catch (error) {
    console.warn("[telegram-ingest] web_app tugmasi:", error.message || error);
    try {
      await callTelegram("sendMessage", {
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: { inline_keyboard: [[{ text: "Boshlash", url }]] },
      });
      return true;
    } catch (fallbackError) {
      console.warn("[telegram-ingest] sendMessage:", fallbackError.message || fallbackError);
      return false;
    }
  }
}

async function replyTooLarge(message, bytes) {
  const limit = Math.round(MAX_BYTES() / 1024 / 1024);
  const size = Math.max(1, Math.round(Number(bytes || 0) / 1024 / 1024));
  await replyTo(
    message.chat?.id,
    `⚠️ Fayl juda katta (~${size} MB). Bot API faqat ${limit} MB gacha yuklab oladi — kichikroq (siqilgan) versiyasini tashlang.`
  );
}

/** Jamoa guruhi va tur takliflari topiki (env orqali). */
const teamChatId = () => String(process.env.TELEGRAM_TEAM_CHAT_ID || "").trim();
const teamTopicId = () => String(process.env.TELEGRAM_TOPIC_ID || "").trim();

function isGroupChat(chat = {}) {
  return chat.type === "group" || chat.type === "supergroup";
}

/** Xabar aynan bizning tur topikidanmi? */
function isOfferTopic(message = {}) {
  const chatId = teamChatId();
  const topicId = teamTopicId();
  if (!chatId || !topicId) return false;
  return (
    String(message.chat?.id ?? "") === chatId &&
    String(message.message_thread_id ?? "") === topicId
  );
}

/** Topik hali ulanmagan bo'lsa — id'larni bir marta aytamiz (spam bo'lmasin). */
const topicNoticeAt = new Map();

function shouldNoticeTopic(key) {
  const now = Date.now();
  const last = topicNoticeAt.get(key) || 0;
  if (now - last < 120000) return false;
  topicNoticeAt.set(key, now);
  return true;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function helpText() {
  const lines = [
    "<b>Assalomu alaykum!</b> Bu — Wandora Tour boti.",
    "",
    "Tur taklifini <b>jamoa guruhidagi maxsus topikka</b> tashlang — rasm yoki video + matn.",
    "U saytning «Turlar» sahifasiga chiqadi va Telegram kanaliga avtomatik nusxalanadi.",
    "",
    "Menga <b>rasm</b> tashlasangiz — u «Yangiliklar» bo‘limiga post bo‘ladi.",
    "",
    "<b>Lidlar:</b> lid-bot yozadigan guruhda <code>/lidlar</code> deb yozing — kontaktlar admin panelga o‘zi tushadi. Yoki lid xabarini shu yerga forward qiling.",
    "",
    `<b>Turlar:</b> ${SITE_URL()}/tours`,
    `<b>Yangiliklar:</b> ${SITE_URL()}/news`,
  ];
  return lines.join("\n");
}


/* ---------------------------------------------------------------- Lidlar ---
 * Bot ham lid qabul qiladi — bot platformasi vebhookni qo‘llamasagina ham
 * ishlaydigan yo‘l:
 *
 *   1. Lid-bot xabar yuboradigan guruh/kanalga bizning botni admin qilib
 *      qo‘shamiz va o‘sha chatda `/lidlar` deb yozamiz → shu chatdagi har bir
 *      kontakt avtomatik `leads` jadvaliga tushadi.
 *   2. Yoki lid xabarini botga forward qilamiz (bir bosish) — bot saqlaydi.
 *
 * Telefon/username topilmasa xabar e’tiborsiz qoldiriladi — chatdagi oddiy
 * suhbat lidga aylanmaydi.
 */

const LEADS_KEY = "leads_chat";

/** Saqlangan manzil: `chatId` yoki `chatId:threadId`. */
async function leadsTarget() {
  const raw = String(process.env.TELEGRAM_LEADS_CHAT_ID || (await getSetting(LEADS_KEY)) || "").trim();
  if (!raw) return null;
  const [chatId, threadId = ""] = raw.split(":");
  return { chatId: chatId.trim(), threadId: threadId.trim(), raw };
}

function targetOf(message = {}) {
  const chatId = String(message.chat?.id ?? "");
  const threadId = String(message.message_thread_id ?? "");
  return threadId ? `${chatId}:${threadId}` : chatId;
}

/** Xabar lidlar chatidanmi (umumiy chat yoki aniq topik)? */
async function isLeadsChat(message = {}) {
  const target = await leadsTarget();
  if (!target) return false;
  if (String(message.chat?.id ?? "") !== target.chatId) return false;
  if (!target.threadId) return true;
  return String(message.message_thread_id ?? "") === target.threadId;
}

function messageText(message = {}) {
  return String(message.text || message.caption || "").trim();
}

function isForwarded(message = {}) {
  return Boolean(message.forward_from || message.forward_from_chat || message.forward_origin || message.forward_sender_name);
}

/**
 * Xabarni lidga aylantiradi.
 * @returns {{ok:boolean, ignored?:string, lead?:object}}
 */
async function ingestLead(message, { source = "telegram", notify = false } = {}) {
  const text = messageText(message);
  const parsed = parseLeadMessage(text);
  if (!parsed) return { ok: true, ignored: "lead_parse_failed" };

  const chatTitle = message.chat?.title || message.chat?.username || "";
  try {
    const result = await createLead({
      ...parsed,
      source,
      meta: {
        telegram: {
          chat_id: message.chat?.id ?? null,
          chat_title: chatTitle || null,
          thread_id: message.message_thread_id ?? null,
          message_id: message.message_id ?? null,
        },
        forwarded: isForwarded(message),
      },
    });
    if (!result.ok) return { ok: true, ignored: result.error };

    if (result.duplicate) {
      if (notify) {
        await replyTo(message.chat?.id, "♻️ Bu kontakt allaqachon lidlar ro‘yxatida — izohi yangilandi.", {
          threadId: message.message_thread_id,
        });
      }
      return { ok: true, duplicate: true, lead: result.lead };
    }
    if (notify) {
      await replyTo(
        message.chat?.id,
        [
          "✅ <b>Lid saqlandi</b>",
          parsed.name ? `Ism: ${escapeHtml(parsed.name)}` : null,
          parsed.phone ? `Telefon: <code>${escapeHtml(parsed.phone)}</code>` : null,
          parsed.username ? `Telegram: @${escapeHtml(parsed.username)}` : null,
          parsed.message ? `Izoh: ${escapeHtml(parsed.message)}` : null,
          "",
          `Panel: ${SITE_URL()}/studio → Lidlar`,
        ]
          .filter(Boolean)
          .join("\n"),
        { threadId: message.message_thread_id }
      );
    }
    return { ok: true, lead: result.lead };
  } catch (error) {
    console.warn("[telegram-ingest] lead:", error.message || error);
    return { ok: true, ignored: "lead_store_failed" };
  }
}

/**
 * Hodisani bazaga yozadi — bot haqiqatan xabar qabul qilganini tekshirish uchun.
 * Xato bo‘lsa jim o‘tadi: jurnal hech qachon ingest’ni buzmasligi kerak.
 */
async function logEvent(message, result = {}, kind = "other") {
  const status = result?.reel
    ? "reel_created"
    : result?.post
      ? "post_created"
      : result?.offer
        ? "offer_created"
        : result?.lead
          ? result?.duplicate
            ? "lead_duplicate"
            : "lead_created"
        : result?.ignored || "handled";
  try {
    await query(
      `insert into bot_events (kind, status, chat_id, chat_title, thread_id)
       values ($1, $2, $3, $4, $5)`,
      [
        String(kind).slice(0, 40),
        String(status).slice(0, 60),
        message?.chat?.id ? String(message.chat.id) : null,
        String(message?.chat?.title || message?.chat?.username || "").slice(0, 120) || null,
        message?.message_thread_id ? String(message.message_thread_id) : null,
      ]
    );
  } catch (error) {
    console.warn("[telegram-ingest] logEvent:", error.message || error);
  }
}

/** Oxirgi bot hodisalari (`/api/bot` uchun). */
export async function botEvents(limit = 5) {
  try {
    const { rows } = await query(
      `select kind, status, chat_id, chat_title, thread_id, created_at
         from bot_events order by created_at desc limit $1`,
      [Math.min(Math.max(Number(limit) || 5, 1), 50)]
    );
    return rows;
  } catch {
    return [];
  }
}

/**
 * Telegram update’ini qayta ishlaydi.
 * @returns {Promise<{ok:boolean, ignored?:string, reel?:object}>}
 */
export async function handleTelegramUpdate(update = {}) {
  const message = update.channel_post || update.message;
  const kind = update.channel_post
    ? "channel_post"
    : update.message
      ? message?.chat?.type === "private"
        ? "private"
        : "message"
      : "other";
  const result = await processUpdate(update);
  if (message) await logEvent(message, result, kind);
  return result;
}

async function processUpdate(update = {}) {
  const message = update.channel_post || update.message;
  if (!message) return { ok: true, ignored: "no_message" };

  const video = pickVideo(message);
  const photo = video ? null : pickPhoto(message);
  const isPrivate = message.chat?.type === "private";

  // `/start` — matn emas, Mini App tugmasi (hamma uchun).
  if (isPrivate && /^\/start\b/i.test(String(message.text || ""))) {
    const sent = await sendStartCard(message.chat?.id);
    return { ok: true, replied: sent, ignored: "start_card" };
  }

  // Shaxsiy chatda faqat ruxsat etilgan akkauntlar yuklay oladi: begona odam
  // video/rasm tashlasa saytga hech narsa tushmaydi.
  if (isPrivate && adminAllowed(message.from?.id ?? message.chat?.id) === false) {
    await replyTo(
      message.chat?.id,
      video || photo
        ? "⛔️ Yuklash huquqi yo‘q. Kontent faqat operatorlar uchun."
        : guestText()
    );
    return {
      ok: true,
      ignored: "not_admin",
      user: {
        id: message.from?.id ? String(message.from.id) : null,
        username: message.from?.username || null,
      },
    };
  }

  // Shaxsiy chatda: `/lidlar` — ulanish holati, forward qilingan kontakt esa lid.
  if (isPrivate) {
    const text = messageText(message);
    if (/^\/lidlar\b/i.test(text)) {
      const target = await leadsTarget();
      await replyTo(
        message.chat?.id,
        target
          ? [
              "ℹ️ <b>Lidlar ulangan</b>",
              "",
              `Manzil: <code>${escapeHtml(target.raw)}</code>`,
              "Shu chatga tushgan har bir kontakt avtomatik saqlanadi.",
              "",
              "O‘zgartirish uchun boshqa guruhda <code>/lidlar</code> deb yozing.",
            ].join("\n")
          : [
              "ℹ️ <b>Lidlar hali ulanmagan</b>",
              "",
              "1-usul (avtomatik): lid-bot xabar yuboradigan guruhga meni qo‘shing va o‘sha guruhda <code>/lidlar</code> deb yozing — kontaktlar o‘zi saqlanadi.",
              "2-usul: lid xabarini shu yerga <b>forward</b> qiling — men saqlayman.",
              "",
              "3-usul (vebhook): tashqi bot to‘g‘ridan-to‘g‘ri <code>POST /api/leads</code> ga yozadi.",
            ].join("\n"),
        { threadId: message.message_thread_id }
      );
      return { ok: true, replied: true, ignored: "leads_status" };
    }
    if (parseLeadMessage(text) && (/^\/lid\b/i.test(text) || isForwarded(message))) {
      return ingestLead(message, { source: "telegram", notify: true });
    }
  }

  // Jamoa guruhi: tur takliflari topiki bo'lsa — sayt + kanalga, aks holda
  // topik hali ulanmaganini aytamiz (id'larni ko'rsatib).
  if (isGroupChat(message.chat)) {
    if (isOfferTopic(message)) {
      return ingestOffer({ message, video, photo });
    }

    // `/lidlar off` — ulanishni bekor qilish.
    if (/^\/lidlar\s+off\b/i.test(messageText(message))) {
      if (adminAllowed(message.from?.id) === false) return { ok: true, ignored: "not_admin" };
      await setSetting(LEADS_KEY, "");
      await replyTo(message.chat?.id, "🛑 Lidlar ulanishi o‘chirildi.", {
        threadId: message.message_thread_id,
      });
      return { ok: true, replied: true, ignored: "leads_unbound" };
    }

    // `/lidlar` — shu chat (yoki shu topik) lidlar manbai bo‘ladi.
    if (/^\/lidlar\b/i.test(messageText(message))) {
      if (adminAllowed(message.from?.id) === false) {
        return { ok: true, ignored: "not_admin" };
      }
      const target = targetOf(message);
      await setSetting(LEADS_KEY, target);
      await replyTo(
        message.chat?.id,
        [
          "✅ <b>Lidlar shu chatga ulandi</b>",
          "",
          `Manzil: <code>${escapeHtml(target)}</code>`,
          "Endi bu yerga tushgan har bir kontakt (telefon yoki @username) avtomatik saqlanadi va admin paneldagi «Lidlar» bo‘limida chiqadi.",
          "",
          "Bekor qilish: <code>/lidlar off</code>",
        ].join("\n"),
        { threadId: message.message_thread_id }
      );
      return { ok: true, replied: true, ignored: "leads_bound" };
    }
    if (await isLeadsChat(message)) {
      const text = messageText(message);
      if (/^\/(lidlar|start|help|id)\b/i.test(text)) {
        return { ok: true, ignored: "leads_help" };
      }
      const captured = await ingestLead(message, { source: "telegram-chat" });
      if (captured.lead || captured.duplicate) return captured;
      return { ok: true, ignored: "leads_no_contact" };
    }
    if (video || photo || /^\/(start|help|id)\b/i.test(String(message.text || ""))) {
      const key = `${message.chat?.id}:${message.message_thread_id || 0}`;
      if (shouldNoticeTopic(key)) {
        await replyTo(
          message.chat?.id,
          [
            "ℹ️ Bu topik hali ulanmagan.",
            "",
            `<b>chat_id:</b> <code>${escapeHtml(String(message.chat?.id ?? ""))}</code>`,
            `<b>topic_id:</b> <code>${escapeHtml(String(message.message_thread_id ?? "—"))}</code>`,
            "",
            "Shu ikkitasini yuboring — topikni tur e’lonlari uchun ulayman.",
          ].join("\n"),
          { threadId: message.message_thread_id }
        );
      }
    }
    return {
      ok: true,
      ignored: "group_not_bound",
      chat: { id: message.chat?.id ?? null, thread: message.message_thread_id ?? null },
    };
  }

  if (!video && !photo) {
    // Shaxsiy chatda /start, /help yoki oddiy matn — yordam xabari.
    if (isPrivate || /^\/(start|help)\b/i.test(message.text || "")) {
      const text = helpText();
      const sent = await replyTo(message.chat?.id, text);
      return { ok: true, replied: sent, ignored: "help_sent" };
    }
    return { ok: true, ignored: "no_video" };
  }

  // Kanal → operator @username / chat_id bo‘yicha. Shaxsiy chatda (botga
  // tashlangan fayl) operator yo‘q bo‘lsa — standart operator yoki "Wandora
  // Tour" nomi bilan qabul qilinadi.
  const ownChannel = isPrivate || isOwnChannel(message.chat);
  const operator =
    (await findOperatorForChat(message.chat || {})) ||
    (ownChannel ? await defaultOperator() : null);

  if (!operator && !ownChannel) {
    // Noma’lum kanal: operator ro‘yxatdan o‘tmagan — kanalda ogohlantiramiz.
    await replyTo(
      message.chat?.id,
      "⚠️ Bu kanal operator sifatida ro‘yxatdan o‘tmagan. Admin panel → Operatorlar bo‘limida qo‘shing."
    );
    return {
      ok: true,
      ignored: "operator_not_registered",
      chat: {
        id: message.chat?.id || null,
        username: message.chat?.username || null,
        title: message.chat?.title || null,
      },
    };
  }

  if (!mediaReady()) {
    // Faylni saqlab bo‘lmaydi — chatda/kanalda ogohlantiramiz.
    await replyTo(
      message.chat?.id,
      "⚠️ Fayl qabul qilindi, lekin saqlash joyi sozlanmagan — lentaga tushmadi."
    );
    console.warn("[telegram-ingest]", mediaHint());
    return { ok: true, ignored: "storage_not_configured", hint: mediaHint() };
  }

  const messageId = String(message.message_id || "");
  if (!messageId) return { ok: true, ignored: "no_message_id" };

  if (photo) {
    return ingestPhoto({ message, photo, operator, messageId, isPrivate });
  }

  const existing = await query(
    `select id from reels
      where telegram_message_id = $2
        and (($1::text is null and operator_id is null) or operator_id = $1)
      limit 1`,
    [operator?.id || null, messageId]
  );
  if (existing.rows[0]) return { ok: true, ignored: "duplicate", id: existing.rows[0].id };

  if (video.file_size && video.file_size > MAX_BYTES()) {
    await replyTooLarge(message, video.file_size);
    return { ok: true, ignored: "video_too_large", limitMb: MAX_BYTES() / 1024 / 1024 };
  }

  const file = await callTelegram("getFile", { file_id: video.file_id });
  if (file.file_size && file.file_size > MAX_BYTES()) {
    await replyTooLarge(message, file.file_size);
    return { ok: true, ignored: "video_too_large", limitMb: MAX_BYTES() / 1024 / 1024 };
  }

  const bytes = await downloadFile(file.file_path);
  const stored = await storeMedia(bytes, extensionFor(file.file_path));

  let posterUrl = null;
  const thumb = video.thumbnail || video.thumb;
  if (thumb?.file_id) {
    try {
      const thumbFile = await callTelegram("getFile", { file_id: thumb.file_id });
      const thumbBytes = await downloadFile(thumbFile.file_path);
      const poster = await storeMedia(thumbBytes, extensionFor(thumbFile.file_path, ".jpg"));
      posterUrl = poster.url;
    } catch {
      posterUrl = null; // poster ixtiyoriy — video birinchi kadri bilan ochiladi
    }
  }

  const authorName = operator?.name || "Wandora Tour";
  const caption = String(message.caption || "").slice(0, 600);
  const title = firstLine(caption, `${authorName} · video`);
  const reelId = `tg-${operator?.slug || "wandora"}-${messageId}`;

  const { rows } = await query(
    `insert into reels
       (id, slug, title, caption, image, video, position, author, place, duration,
        operator_id, source, telegram_message_id, channel_handle, created_at)
     values ($1, $2, $3, $4, $5, $6, '50% 50%', $7, $8, $9, $10, 'telegram', $11, $12, now())
     on conflict do nothing
     returning id`,
    [
      reelId,
      operator?.slug || "wandora",
      title,
      caption,
      posterUrl,
      stored.url,
      authorName,
      operator?.place || "",
      formatDuration(video.duration),
      operator?.id || null,
      messageId,
      operator?.channel || resolveChannelHandle(message),
    ]
  );

  if (!rows[0]) {
    return { ok: true, ignored: "duplicate", id: reelId };
  }

  const reel = await getReel(reelId, "");

  // Botga (shaxsiy chatga) tashlangan bo‘lsa — darhol tasdiq va havola.
  if (isPrivate) {
    await replyTo(
      message.chat?.id,
      `✅ Video saqlandi.\n\n<b>${escapeHtml(title)}</b>\n\nTur e’loni bo‘lsa — guruh topikiga tashlang, saytning «Turlar» sahifasiga chiqadi.`
    );
  }

  return { ok: true, reel, created: true };
}

/**
 * Topikdagi post → tur taklifi: fayl bazaga saqlanadi (sayt uchun), post esa
 * Telegram kanaliga nusxalanadi. Matn, narx, davomiylik va sana ajratiladi.
 */
async function ingestOffer({ message, video, photo }) {
  const messageId = String(message.message_id || "");
  if (!messageId) return { ok: true, ignored: "no_message_id" };
  const chatId = String(message.chat?.id ?? "");
  const threadId = String(message.message_thread_id ?? "");

  if (await offerExists(chatId, messageId)) {
    return { ok: true, ignored: "duplicate" };
  }

  if (!mediaReady() && (video || photo)) {
    await replyTo(message.chat?.id, "⚠️ Saqlash joyi sozlanmagan — sayt uchun fayl saqlanmadi.", {
      threadId,
    });
    return { ok: true, ignored: "storage_not_configured", hint: mediaHint() };
  }

  let imageUrl = null;
  let videoUrl = null;

  if (video) {
    try {
      const file = await callTelegram("getFile", { file_id: video.file_id });
      if (file.file_size && file.file_size > MAX_BYTES()) {
        await replyTooLarge(message, file.file_size);
        return { ok: true, ignored: "video_too_large" };
      }
      const bytes = await downloadFile(file.file_path);
      const stored = await storeMedia(bytes, extensionFor(file.file_path));
      videoUrl = stored.url;

      const thumb = video.thumbnail || video.thumb;
      if (thumb?.file_id) {
        try {
          const thumbFile = await callTelegram("getFile", { file_id: thumb.file_id });
          const thumbBytes = await downloadFile(thumbFile.file_path);
          const poster = await storeMedia(thumbBytes, extensionFor(thumbFile.file_path, ".jpg"));
          imageUrl = poster.url;
        } catch {
          imageUrl = null;
        }
      }
    } catch (error) {
      console.warn("[telegram-ingest] offer video:", error.message || error);
      await replyTo(message.chat?.id, "⚠️ Videoni yuklab bo‘lmadi — qayta urinib ko‘ring.", {
        threadId,
      });
      return { ok: true, ignored: "download_failed" };
    }
  } else if (photo) {
    try {
      const file = await callTelegram("getFile", { file_id: photo.file_id });
      const bytes = await downloadFile(file.file_path);
      const stored = await storeMedia(bytes, extensionFor(file.file_path, ".jpg"));
      imageUrl = stored.url;
    } catch (error) {
      console.warn("[telegram-ingest] offer photo:", error.message || error);
    }
  }

  const caption = String(message.caption || message.text || "").slice(0, 4000);
  const parsed = parseOfferText(caption);

  const offer = await createOffer({
    title: parsed.title,
    text: parsed.text,
    price: parsed.price,
    duration: parsed.duration,
    dates: parsed.dates,
    image: imageUrl,
    video: videoUrl,
    chatId,
    messageId,
    threadId,
  });

  if (!offer) return { ok: true, ignored: "duplicate" };

  // Kanalga nusxalash (fayl qayta yuklanmaydi).
  let channelOk = false;
  const channel = String(process.env.TELEGRAM_CHANNEL_ID || "").trim();
  if (channel) {
    try {
      const copied = await callTelegram("copyMessage", {
        chat_id: channel,
        from_chat_id: message.chat?.id,
        message_id: Number(messageId),
      });
      channelOk = true;
      await setOfferChannelMessage(offer.id, copied?.message_id);
      // Havola faqat ommaviy kanal (@username) uchun ma'noli: raqamli id'dan
      // t.me manzil yasab bo'lmaydi.
      const handle = channel.startsWith("@") ? channel.slice(1) : "";
      if (copied?.message_id && handle) {
        await query("update offers set channel_link = $2 where id = $1", [
          offer.id,
          `https://t.me/${handle}/${copied.message_id}`,
        ]);
      }
    } catch (error) {
      console.warn("[telegram-ingest] copyMessage:", error.message || error);
    }
  }

  await replyTo(
    message.chat?.id,
    [
      channelOk
        ? "✅ Saytga va kanalga joylandi."
        : "✅ Saytga joylandi (kanalga nusxalab bo‘lmadi — bot kanalda admin bo‘lsin).",
      "",
      `<b>${escapeHtml(offer.title)}</b>`,
      offer.price ? `Narx: ${escapeHtml(offer.price)}` : null,
      offer.dates ? `Sana: ${escapeHtml(offer.dates)}` : null,
      `${SITE_URL()}/tours`,
    ]
      .filter(Boolean)
      .join("\n"),
    { threadId }
  );

  return { ok: true, offer, channel: channelOk, created: true };
}

/** Rasm → "Yangiliklar" bo‘limidagi post. */
async function ingestPhoto({ message, photo, operator, messageId, isPrivate }) {
  if (photo.file_size && photo.file_size > MAX_BYTES()) {
    await replyTooLarge(message, photo.file_size);
    return { ok: true, ignored: "photo_too_large", limitMb: MAX_BYTES() / 1024 / 1024 };
  }

  const file = await callTelegram("getFile", { file_id: photo.file_id });
  const bytes = await downloadFile(file.file_path);
  const stored = await storeMedia(bytes, extensionFor(file.file_path, ".jpg"));

  const caption = String(message.caption || "").slice(0, 1000);
  const authorName = operator?.name || message.chat?.title || "Wandora Tour";
  const title = firstLine(caption, `${authorName} · yangi post`, 120);

  const { post, duplicate } = await createMediaPost({
    title,
    body: caption,
    tag: operator?.name || "Yangilik",
    image: stored.url,
    channel: operator?.channel || resolveChannelHandle(message),
    author: authorName,
    operatorId: operator?.id || null,
    telegramMessageId: messageId,
  });

  if (duplicate) return { ok: true, ignored: "duplicate" };

  if (isPrivate) {
    await replyTo(
      message.chat?.id,
      `✅ Rasm saytga post bo‘lib tushdi.\n\n<b>${escapeHtml(title)}</b>\n${SITE_URL()}/news`
    );
  }

  return { ok: true, post, created: true };
}

/** Env’da ko‘rsatilgan o‘z kanalimiz (chat id yoki @username). */
function configuredChannelHandles() {
  return [process.env.TELEGRAM_CHANNEL_ID, process.env.TELEGRAM_CHANNEL, process.env.VITE_TELEGRAM_CHANNEL]
    .filter(Boolean)
    .map((value) =>
      String(value)
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\/(t\.me|telegram\.me)\//, "")
        .replace(/^@/, "")
    )
    .filter(Boolean);
}

/** Post shu kanaldan kelganmi (env’dagi kanal)? */
function isOwnChannel(chat = {}) {
  const handles = configuredChannelHandles();
  if (!handles.length) return false;
  const username = String(chat.username || "").toLowerCase();
  const id = String(chat.id || "").toLowerCase();
  return handles.some((handle) => handle === username || handle === id);
}

/** `npm run telegram:webhook` — setWebhook ni bir marta chaqiradi. */
/**
 * Botning haqiqiy holati: `getMe` + `getWebhookInfo`. Token qaytarilmaydi —
 * faqat bot nomi, webhook manzili va oxirgi xato matni.
 */
let cachedIdentity = null;

/**
 * Botning haqiqiy `getMe` javobi (jarayon davomida keshlanadi). Env’dagi
 * `TELEGRAM_BOT_USERNAME` xato bo‘lishi mumkin — haqiqiy manba shu.
 */
export async function botIdentity() {
  if (cachedIdentity) return cachedIdentity;
  if (!TOKEN()) return null;
  try {
    cachedIdentity = await callTelegram("getMe");
  } catch {
    cachedIdentity = null;
  }
  return cachedIdentity;
}

export async function botInfo() {
  if (!TOKEN()) return { configured: false };
  try {
    const me = await botIdentity();
    let webhook = null;
    let webhookError = null;
    try {
      const info = await callTelegram("getWebhookInfo");
      webhook = {
        url: info?.url || "",
        pending: info?.pending_update_count ?? 0,
        lastError: info?.last_error_message || null,
        lastErrorAt: info?.last_error_date || null,
        allowed: info?.allowed_updates || null,
        maxConnections: info?.max_connections ?? null,
      };
    } catch (error) {
      webhookError = String(error.message || error);
    }

    // Chat menyusidagi tugma (Mini App) — Telegram qabul qilganini shu yerdan
    // ko'rish mumkin: `type: "web_app"` bo'lsa "Boshlash" tugmasi o'rnatilgan.
    let menu = null;
    try {
      const current = await callTelegram("getChatMenuButton");
      menu = {
        type: current?.type || null,
        text: current?.text || null,
        url: current?.web_app?.url || null,
      };
    } catch (error) {
      menu = { error: String(error.message || error) };
    }

    return {
      configured: true,
      bot: { id: me?.id ?? null, username: me?.username ?? null, name: me?.first_name ?? null },
      webhook,
      webhookError,
      menu,
      storageReady: mediaReady(),
      storageHint: mediaHint(),
    };
  } catch (error) {
    return { configured: true, error: String(error.message || error) };
  }
}

let webhookTask = null;

/**
 * Webhook’ni o‘zi ulaydi (idempotent): birinchi chaqiruvda `getWebhookInfo`,
 * manzil boshqacha bo‘lsa `setWebhook`. Storage tayyor bo‘lmasa — tegmaydi,
 * aks holda kanaldan kelgan videolar yo‘qolib ketardi.
 */
/**
 * Chat menyusidagi tugma: “Boshlash” → Mini App. Bir marta uriniladi; Telegram
 * rad etsa (domen BotFather’da tasdiqlanmagan bo‘lsa) ingest buzilmaydi —
 * inline tugma baribir ishlaydi.
 */
let menuTask = null;

export function ensureMenuButton() {
  if (!ingestConfigured()) return Promise.resolve({ ok: false, reason: "not_configured" });
  if (menuTask) return menuTask;
  menuTask = callTelegram("setChatMenuButton", {
    menu_button: { type: "web_app", text: "Boshlash", web_app: { url: SITE_URL() } },
  })
    .then(() => ({ ok: true }))
    .catch((error) => ({ ok: false, reason: String(error.message || error) }));
  return menuTask;
}

export function ensureWebhook(origin) {
  if (!ingestConfigured()) return Promise.resolve({ ok: false, reason: "not_configured" });
  ensureMenuButton().catch(() => {});
  if (webhookTask) return webhookTask;
  const url = webhookUrlHint(origin);
  if (!url) return Promise.resolve({ ok: false, reason: "origin_missing" });
  webhookTask = (async () => {
    const info = await callTelegram("getWebhookInfo");
    if (info?.url === url) return { ok: true, url, already: true };
    const result = await registerWebhook(url);
    return { ok: true, url, registered: true, description: result?.description || "ok" };
  })().catch((error) => {
    webhookTask = null;
    return { ok: false, reason: String(error.message || error) };
  });
  return webhookTask;
}

export async function registerWebhook(url) {
  const secret = webhookSecret();
  if (!secret) throw new Error("TELEGRAM_WEBHOOK_SECRET is not set");
  const result = await callTelegram("setWebhook", {
    url,
    secret_token: secret,
    allowed_updates: ["channel_post", "message"],
    drop_pending_updates: true,
  });
  return result;
}
