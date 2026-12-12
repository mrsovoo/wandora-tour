-- Wandora Tour — reels sxemasi (Neon / Postgres).
-- `npm run db:seed` shu faylni bajaradi, ya'ni qayta ishga tushirish xavfsiz.

create table if not exists reels (
  id          text primary key,
  slug        text not null,
  title       text not null,
  caption     text not null default '',
  image       text not null,
  video       text,
  position    text default '50% 50%',
  author      text not null,
  place       text default '',
  duration    text default '',
  visibility  text not null default 'public',
  created_at  timestamptz not null default now()
);

create index if not exists reels_created_idx on reels (created_at desc);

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
