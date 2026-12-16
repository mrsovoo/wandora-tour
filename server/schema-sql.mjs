/**
 * `db/schema.sql` ning nusxasi (JS modul) — Vercel funksiyasi fayl tizimidan
 * o‘qiy olmaydi, shuning uchun sxema import qilinadi.
 *
 *   npm run schema:sync   # db/schema.sql o‘zgargach qayta yaratish
 */
export const schemaSql = `-- Wandora Tour — reels sxemasi (Neon / Postgres).
-- \`npm run db:seed\` shu faylni bajaradi, ya'ni qayta ishga tushirish xavfsiz.

create table if not exists reels (
  id          text primary key,
  slug        text not null,
  title       text not null,
  caption     text not null default '',
  image       text,                       -- poster ixtiyoriy (kanal videosida thumbnail bo‘lmasa null)
  video       text,
  position    text default '50% 50%',
  author      text not null,
  place       text default '',
  duration    text default '',
  visibility  text not null default 'public',
  created_at  timestamptz not null default now()
);

create index if not exists reels_created_idx on reels (created_at desc);

-- Eski bazalarda \`image\` NOT NULL bo‘lgan: poster’siz videolar ham qabul qilinadi.
alter table reels alter column image drop not null;

-- Tur operatorlari: har biri o‘z Telegram kanaliga ega. Bot o‘sha kanalga
-- administrator bo‘lsa, kanalga tashlangan video avtomatik reelsga tushadi.
create table if not exists operators (
  id          text primary key,
  name        text not null,
  slug        text not null unique,
  channel     text,                       -- @username (kichik harflar bilan)
  chat_id     text,                       -- -100... (username bo‘lmasa)
  place       text default '',
  site        text,
  logo        text,
  verified    boolean not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists operators_channel_idx on operators (lower(channel));

-- Mavjud bazani buzmasdan ustun qo‘shish (idempotent migratsiya).
alter table reels add column if not exists operator_id text references operators(id) on delete set null;
alter table reels add column if not exists source text not null default 'manual';
alter table reels add column if not exists telegram_message_id text;
alter table reels add column if not exists channel_handle text;

create unique index if not exists reels_telegram_unique
  on reels (operator_id, telegram_message_id)
  where telegram_message_id is not null;

-- Layklar sessiya bo‘yicha: yangi reel 0 laykdan boshlanadi, demo raqamlar yo‘q.
create table if not exists reel_likes (
  reel_id     text not null references reels(id) on delete cascade,
  session_id  text not null,
  created_at  timestamptz not null default now(),
  primary key (reel_id, session_id)
);

create index if not exists reel_likes_reel_idx on reel_likes (reel_id);

create table if not exists reel_comments (
  id          bigserial primary key,
  reel_id     text not null references reels(id) on delete cascade,
  name        text not null,
  body        text not null,
  session_id  text,
  created_at  timestamptz not null default now()
);

create index if not exists reel_comments_reel_idx
  on reel_comments (reel_id, created_at);

-- Jamoa guruhining maxsus topikidan kelgan tur takliflari.
create table if not exists offers (
  id                  text primary key,
  slug                text not null default 'offer',
  title               text not null,
  body                text not null default '',
  price               text,
  duration            text,
  dates               text,
  image               text,
  video               text,
  status              text not null default 'published',
  channel_link        text,
  telegram_chat_id    text,
  telegram_message_id text,
  telegram_thread_id  text,
  channel_message_id  text,
  created_at          timestamptz not null default now()
);

create index if not exists offers_created_idx on offers (created_at desc);

create unique index if not exists offers_telegram_unique
  on offers (telegram_chat_id, telegram_message_id)
  where telegram_message_id is not null;

-- Bot hodisalari: webhook haqiqatan xabar qabul qilganini ko'rish uchun.
create table if not exists bot_events (
  id          bigserial primary key,
  kind        text not null default '',
  status      text not null default '',
  chat_id     text,
  chat_title  text,
  created_at  timestamptz not null default now()
);

alter table bot_events add column if not exists thread_id text;

create index if not exists bot_events_created_idx on bot_events (created_at desc);

-- Fayllar bazada (Blob ulanmagan serverless hosting uchun).
create table if not exists media_blobs (
  name        text primary key,
  mime        text not null default 'application/octet-stream',
  size        integer not null default 0,
  bytes       bytea not null,
  created_at  timestamptz not null default now()
);

-- Kanaldan/botga tashlangan rasmlar — saytning "Yangiliklar" bo'limi.
create table if not exists posts (
  id                  text primary key,
  slug                text not null default 'post',
  title               text not null,
  body                text not null default '',
  tag                 text not null default 'Yangilik',
  image               text,
  destination         text,
  channel             text,
  author              text not null default 'Wandora Tour',
  operator_id         text references operators(id) on delete set null,
  telegram_message_id text,
  source              text not null default 'telegram',
  created_at          timestamptz not null default now()
);

create index if not exists posts_created_idx on posts (created_at desc);

create unique index if not exists posts_telegram_unique
  on posts (telegram_message_id)
  where telegram_message_id is not null;

-- Eski yozuvlar: shaxsiy chatdan tushgan fayllarda chat.username atributsiya
-- bo'lib qolgan edi. Kanal manzili doim '@' bilan boshlanadi.
update reels set channel_handle = null
 where channel_handle is not null and channel_handle not like '@%';
update posts set channel = null
 where channel is not null and channel not like '@%';
-- Lidlar: sayt formasi va tashqi lid-botlardan kelgan kontaktlar (admin panel).
create table if not exists leads (
  id          bigserial primary key,
  public_id   text unique not null,
  name        text not null default '',
  phone       text,
  username    text,
  source      text not null default 'site',
  interest    text,
  message     text,
  budget      text,
  status      text not null default 'new',
  owner       text,
  meta        jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists leads_created_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);
create index if not exists leads_phone_idx on leads (phone);

-- Bot sozlamalari (key/value): masalan, lidlar qaysi chatdan avtomatik olinadi.
create table if not exists bot_settings (
  key         text primary key,
  value       text not null,
  updated_at  timestamptz not null default now()
);
`;

export default schemaSql;
