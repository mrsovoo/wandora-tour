# Wandora — travel, the slow way

![Wandora Tour](public/brand/wandora-logo.png)

A single codebase that behaves like two products:

- **On a phone** it is an app — greeting, search, region chips, a swipeable
  destination carousel, a floating tab bar, and an app-style destination sheet.
- **On a desktop** it is a website — sticky navigation, a cinematic hero with a
  booking search, an editorial destination grid, tour cards, a sticky booking
  panel and a full footer.

Both views share the same data, wishlist and application (ariza) flow, and the
whole interface is written in Uzbek (latin script). A third surface — the admin
panel — runs from the same build on `admin.wandoratour.uz`.

| Phone | Destination | Desktop |
| --- | --- | --- |
| ![Mobile home](docs/preview-mobile.jpg) | ![Mobile destination](docs/preview-detail.jpg) | ![Desktop home](docs/preview-desktop.jpg) |

| Kirish (telefon tasdiqlash) | Admin panel |
| --- | --- |
| ![Login](docs/preview-auth.jpg) | ![Admin](docs/preview-admin.jpg) |

![Content studio](docs/preview-studio.jpg)

## Audit va holat

Sayt bo'yicha to'liq audit, tuzatilgan kamchiliklar va keyingi bosqich rejasi:
[AUDIT.md](AUDIT.md).

## Brand

The Wandora Tour logo lives in `public/brand/`. Its geometry is used as-is — the
assets only drop the artboard, crop to the artwork and switch the wordmark colour
for dark surfaces; nothing is redrawn:

| File | Use |
| --- | --- |
| `wandora-logo.svg` | vector master — charcoal wordmark on light surfaces (header, cards) |
| `wandora-logo-light.svg` | vector master — white wordmark + light-blue “TOUR” on dark surfaces (footer) |
| `wandora-mark.svg` | bird mark on its own, vector |
| `wandora-logo.png`, `wandora-logo-light.png`, `wandora-mark.png` | raster exports of the same vectors (README, avatars, previews) |

The SVG is the source of truth: it is cropped tight to the artwork, has no
artboard background, uses ASCII gradient ids and is rendered at every size by the
`Logo` component, so the header, footer and sheets stay sharp on any display.

The browser tab and the installable app use the mark on a charcoal rounded tile
(`favicon.svg`, `favicon.png`, `icons/apple-touch-icon.png`, `icons/icon-192.png`,
`icons/icon-512.png`), and the app/site name is **Wandora Tour** in the tab title,
manifest, iOS home screen and `application-name`.

Interface colours follow the logo: brand blue `#0a7fe0` (`brand-600`), deep
`#0466bf` for hovers, tinted surfaces (`brand-50` / `brand-100`), charcoal ink
`#14161a` and a cool background `#f2f6fb`. Amber `#f5b544` is reserved for star
ratings.

## What works

- **Navigation** – a tighter desktop header (Reels, Sayohatchilar, Telegram link,
  account pill) and a five-tab bar on phones; nothing wraps at `1024–1536px`.
- **Responsive shell** – below `1024px` the app layout is used (max-width `480px`,
  floating tab bar with icon + label per tab, safe-area padding); at `1024px` and
  up the desktop site takes over with its own navigation and footer.
- **Search & filters** – search from the home, header or Explore page; filter by
  region; sort by rating or price; graceful empty states.
- **Swipeable carousel** – cards peek from both sides, snap to centre, and the
  heart saves the place.
- **Wishlist** – persisted in `localStorage`, visible in the header, tab bar,
  wishlist page and account page.
- **Destination detail** – gallery, expandable description, highlights, practical
  info, local host, upcoming tours, traveller **reviews with ratings**, “sizga ham
  yoqishi mumkin” recommendations, and an **application flow** (departure,
  travellers, contact details, note, live total, confirmation).
- **Reels** – `/reels` behaves like Instagram Reels: one full-screen 9:16 clip per
  viewport, snap scrolling, autoplay for the visible clip only, mute toggle,
  like / comment sheet / share / save, a destination link and a Telegram submit
  link. Real mp4 clips live in `public/reels/`; `?start=<reel-id>` deep-links a
  single reel (the home rail uses it).
- **Sayohatchilar** – `/travelers` answers “kim qayerga yo‘l olgan”: name, origin,
  destination, dates and status, with the signed-in traveller’s own application
  pinned first. Phone and email never appear.
- **Reviewlar** – every destination accepts a rating and a comment; the average,
  the count and the newest reviews update everywhere through `wandora:reviews`.
- **News** – `/news` mirrors the Telegram channel: seeded posts plus anything
  published from the studio, with tags, dates and links back to destinations.
- **Content studio** – `/studio` writes one post and publishes it to the site and
  the channel: live Telegram bubble and site-card previews, image picker,
  destination/tag/channel settings, draft states and a published list.
- **Account** – `/kirish` collects name, email and phone, then confirms the phone
  with a 6-digit code before the account is usable. The same account prefills
  every application.
- **Applications** – every “Ariza qoldirish” creates a record with tour, date,
  guests, total, contact details and a note. It appears instantly in the profile
  and in the admin panel, where a human calls and confirms it.
- **Admin panel** – `admin.wandoratour.uz` (or `/admin` anywhere) opens a separate
  shell: dashboard, application inbox with statuses/search/CSV/detail drawer,
  customer directory, post publishing and settings.
- **Mobile menu** – a proper sheet menu on phones (all sections, wishlist count,
  account/login) next to the floating tab bar.
- **Desktop extras** – sticky booking card, share/copy link, itinerary download,
  newsletter form, PWA manifest so the mobile view can be installed.
- **Responsive** – phones up to `640px` use the swipe carousel; tablets get a
  two/three-column grid and a centred tab bar; from `1024px` the website takes over.

## Kirish va arizalar

Login at `/kirish` is three fields — **ism, email, telefon** — followed by a
6-digit phone confirmation. In this demo the SMS is not sent: the code appears in
a labelled box on the same screen, and both the code and its 5-minute expiry are
kept in the browser. The verified account lives in `wandora:users` with the active
session in `wandora:session`, so the booking sheet prefills name, phone and email
and the applications show up in the profile.

The application (ariza) flow replaces the old “instant booking”:

1. On a destination or tour the visitor presses **Ariza qoldirish**.
2. The sheet asks for the departure date, number of travellers, name, phone,
   email and an optional note. No payment is taken.
3. Submitting creates an application with status `new` inside
   `wandora:applications` and shows its number (`APP-1041`).
4. The admin receives it, calls the number, and moves it through
   `new → contacted → confirmed` (or `cancelled`). The profile reflects the same
   status.

```js
application = {
  id, name, email, phone, tripTitle, destination, date, guests, total, note,
  status: "new" | "contacted" | "confirmed" | "cancelled",
  adminNote, createdAt, statusUpdatedAt, userId,
};
```

## Admin panel

`admin.wandoratour.uz` is served by the **same build** as the public site; the
app checks `window.location.hostname` at startup and renders the admin shell for
any host that starts with `admin.`. Opening `/admin` on the root domain works as
a shortcut for local previews.

Boshlang‘ich kirish (panel ichida — **Sozlamalar → Admin hisobi** — o‘zgartiriladi):

```
login:    demo
password: demo
```

The panel has five sections:

| Section | What it does |
| --- | --- |
| **Boshqaruv** | today's counters, latest applications, status distribution, quick links |
| **Arizalar** | filter by status, search by name/phone/id, CSV export, detail drawer with tap-to-call, Telegram, private note and confirm/reject actions |
| **Postlar** | the content studio embedded, publishing to `/news` and the Telegram channel |
| **Mijozlar** | verified accounts plus guest applicants merged by phone, with call/email links and application counts |
| **Sozlamalar** | channel name/handle, admin session and demo-mode notes |

### Deploying the subdomain

1. Create a DNS record for the subdomain that points at the same host as the
   root site:
   `admin.wandoratour.uz  CNAME  wandoratour.uz` (or the same A record).
2. Attach the subdomain to the same static site / CDN in your hosting provider.
3. Keep the SPA fallback for **both** hostnames so deep links work:

   ```
   # Netlify public/_redirects
   /*  /index.html  200
   ```

   ```json
   // Vercel vercel.json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```

4. Build once and deploy the same `dist/` to both hostnames — there is no
   separate admin bundle and no build-time switch.

Production note: this repository is a front-end demo. The admin password, the
SMS code and all records live in `localStorage`; a real deployment must move
auth, OTP delivery and applications to a server (the same contract as the
Telegram endpoint), issue an httpOnly session, and add role checks server-side.
The UI and the data shape stay the same.

`localStorage` is scoped to one origin, so in the demo an application created on
`wandoratour.uz` is visible in the admin section on that same origin (for example
`/admin`), while a separate `admin.` host needs the real shared API to see it.

## Bot va Telegram kanal

Postlar saytga darhol tushadi. Kanalga yuborish uchun bot tokeni **serverda**
turadi — brauzerga hech qachon chiqmaydi:

```bash
# 1. @BotFather orqali bot yarating va tokenni oling.
# 2. Botni kanalga administrator qilib, "post messages" huquqini bering.
# 3. .env ga TELEGRAM_BOT_TOKEN va TELEGRAM_CHANNEL_ID ni yozing.
npm run publish                    # http://0.0.0.0:8787/api/publish
```

`server/publish.mjs` `.env` ni o‘zi o‘qiydi (qo‘shimcha kutubxonasiz); haqiqiy
muhit o‘zgaruvchilari fayldagidan ustun turadi.

### Tur takliflari: guruh topikidan saytga va kanalga

Jamoa guruhidagi bitta topik tur e’lonlari uchun ishlatiladi. Topikka tashlangan
**rasm yoki video + matn**:

1. bazaga saqlanadi (fayl `media_blobs` jadvalida, Blob kerak emas);
2. matndan narx, davomiylik va sana ajratiladi;
3. saytning [`/tours`](https://wandora-tour.vercel.app/tours) sahifasida
   «Yangi takliflar» blokida chiqadi (eng yangisi birinchi);
4. `@wandoratour` kanaliga `copyMessage` bilan nusxalanadi — «Telegram’da
   ko‘rish» tugmasi shu postga olib boradi.

Sozlash tartibi:

1. `@BotFather` → `/setprivacy` → **Disable**. Bot guruhdagi oddiy xabarlarni
   (rasm/video) faqat shunda oladi — yoki botni guruhda **administrator** qiling.
2. Botni guruhga qo‘shing, tur e’lonlari uchun alohida **topic** oching.
3. O‘sha topikka bir marta rasm tashlang: topik hali ulanmagan bo‘lsa, bot
   javobida `chat_id` va `topic_id` ni yozib beradi.
4. Vercel → Settings → Environment Variables: `TELEGRAM_TEAM_CHAT_ID`
   (`-100...`) va `TELEGRAM_TOPIC_ID` (masalan `7`). Redeploy.
5. Botni kanalda **administrator** qiling (post yuborish huquqi) — aks holda
   post faqat saytga tushadi va bot buni javobida aytadi.

Holatni tekshirish: `/api/bot` — jurnal, webhook, saqlash joyi va oxirgi
hodisalar (`offer_created`, `group_not_bound`, `duplicate`).

So‘ng saytni endpoint bilan yig‘ing:

```bash
VITE_TELEGRAM_ENDPOINT=https://api.example.com/api/publish npm run build
```

Endpoint yo‘q bo‘lsa studiya **demo rejimda** ishlaydi: post saytga chiqadi,
xabar nusxalanadi va Telegram ulashish oynasi ochiladi.

`server/publish.mjs` — bog‘lanishsiz (dependency-free) namuna: `sendPhoto` yoki
`sendMessage` orqali kanalga post qiladi. Uni almashtirish uchun istalgan
serverless funksiya yetarli — kontrakt: `POST /api/publish`
`{ channel, text, photoUrl, siteUrl }` → `{ ok: true }`.

## Stack

React 18 · Vite 5 · Tailwind CSS 3 · React Router 6 · lucide-react ·
Plus Jakarta Sans (self-hosted via Fontsource).

## Run it

```bash
cp .env.example .env   # ixtiyoriy: Telegram endpoint/kanal va server porti
npm install
npm run dev            # http://localhost:5173
npm run build
npm run preview        # dist/ ni 4173 da ko‘rsatadi
```

Node 18+ recommended. Destinations, tours and reviews live in `src/data/travel.js`;
accounts (with the demo OTP), applications and admin sessions are kept in
`localStorage`. Reels are served by `server/api.mjs`: with a Neon `DATABASE_URL`
they come from Postgres, without one the app falls back to the bundled demo feed
(marked **DEMO** in the UI).

### Env

`.env.example` — barcha o‘zgaruvchilarning izohli namunasi; `.env` esa sizning
lokal qiymatlaringiz va u gitga tushmaydi. `VITE_*` qiymatlar build vaqtida
brauzerga chiqadi, shuning uchun ularga token yoki parol yozmang. Bot tokeni
faqat `server/publish.mjs` da, ya’ni serverda ishlatiladi.

| Fayl | Kim o‘qiydi | Nima uchun |
| --- | --- | --- |
| `VITE_TELEGRAM_ENDPOINT` | brauzer | publish server manzili; bo‘sh bo‘lsa demo rejim |
| `VITE_TELEGRAM_CHANNEL` | brauzer | studiyadagi standart kanal |
| `VITE_TELEGRAM_URL` | brauzer | navbar/footer/reels dagi Telegram havolasi |
| `DATABASE_URL` | server | Neon/Postgres ulanish satri (reels, operatorlar) |
| `TELEGRAM_WEBHOOK_SECRET` | server | webhook imzosi (majburiy, kanal qabuli uchun) |
| `TELEGRAM_BOT_USERNAME` | server | admin panelidagi bot havolasi |
| `PUBLIC_API_URL` | server | webhook manzili uchun tashqi HTTPS domen |
| `MEDIA_DIR` / `MEDIA_URL_PATH` | server | video saqlash joyi va saytdagi yo‘l |
| `MAX_VIDEO_MB` | server | klip hajmi chegarasi (sukut 20) |
| `VITE_API_URL` | brauzer | API boshqa domenda bo‘lsa (aks holda `/api`) |
| `PORT` | server | API va publish server porti (`8787`) |
| `TELEGRAM_BOT_TOKEN` | server | BotFather tokeni |
| `TELEGRAM_CHANNEL_ID` | server | standart kanal |
| `TELEGRAM_TEAM_CHAT_ID` | server | jamoa guruhi (`-100...`) — tur takliflari |
| `TELEGRAM_TOPIC_ID` | server | shu guruhdagi topik id’si |
| `ADMIN_LOGIN` / `ADMIN_PASSWORD` | server | admin panelga kirish (sukut: `demo` / `demo`) |
| `ADMIN_SECRET` | server | admin token imzosi siri (bo‘sh bo‘lsa `STUDIO_KEY`) |
| `LEAD_INTAKE_TOKEN` | server | lid-botlar uchun kalit (`x-lead-token`) |
| `TELEGRAM_LEADS_CHAT_ID` | server | lidlar avtomatik olinadigan chat (`chat:topic`); botda `/lidlar` ham shu vazifani qiladi |
| `STUDIO_KEY` | server | admin panel yozuv amallari kaliti |
| `ALLOWED_ORIGIN` | server | CORS origin |

To‘liq jadval, papka tuzilishi va deploy qo‘llanmasi:
[docs/ARXITEKTURA.md](docs/ARXITEKTURA.md).

## Neon (reels bazasi)

Reels endi ixtiyoriy ravishda **[Neon](https://neon.tech)** Postgres’idan
o‘qiladi. Ulanmagan payt lenta demo bo‘lib qoladi; `DATABASE_URL` qo‘yilganda
hamma raqam — layk, izoh, hisoblagich — haqiqiy jadval qatorlaridan olinadi,
ya’ni **yangi klip 0 layk / 0 izohdan boshlanadi**.

```bash
# 1. Neon loyihasidan connection string oling (sslmode=require bilan)
# 2. .env ga yozing — bu satr faqat serverda qoladi, VITE_ prefiksisiz:
#    DATABASE_URL=postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
npm run db:seed        # sxema + 8 demo klip (0 layk, 0 izoh)
npm run api            # API + Telegram publish, http://localhost:8787

# 3. Ikkinchi terminalda:
npm run dev            # /api so‘rovlari 8787 ga proksilanadi
```

- `npm run db:seed -- --demo` — taqdimot uchun demo izohlarni ham qo‘shadi;
  layklar baribir 0 bo‘lib qoladi.
- Seed 8 demo operatorni ham yaratadi — har birining o‘z kanali bor.
- Baza bo‘sh bo‘lsa `/reels` “Hozircha reel yo‘q → Studiyaga o‘tish” holatini
  ko‘rsatadi.
- Sxema: `db/schema.sql` (`reels`, `reel_likes`, `reel_comments`).
- API: `GET /api/health`, `GET /api/reels`, `POST /api/reels`,
  `POST /api/reels/:id/like`, `GET|POST /api/reels/:id/comments`,
  `POST /api/publish`.
- Layk sessiya bo‘yicha (`localStorage` dagi `wandora:session-id`) — bir odam
  bir klipga bir marta layk bosadi.
- Productionda API’ni alohida joylashtiring (`node server/api.mjs`) va build
  vaqtida `VITE_API_URL=https://api.domen.uz` bering; `POST /api/reels` uchun
  `STUDIO_KEY` qo‘yishni unutmang.

### Operatorlar va Telegram kanallari

Har bir tur operatorining o‘z kanali bo‘lishi mumkin: kanalga tashlangan video
**avtomatik `/reels` ga** tushadi, operator nomi, tasdiqlangan belgisi va kanal
havolasi bilan. Layk va izoh noldan boshlanadi.

1. Admin panel → **Operatorlar** → operator nomi va `@kanal`ini qo‘shing
   (yoki `POST /api/operators`).
2. Botni o‘sha kanalga **administrator** qilib qo‘shing (post yuborish huquqi).
3. Webhook’ni bir marta ro‘yxatdan o‘tkazing:

```bash
# .env
PUBLIC_API_URL=https://api.domen.uz
TELEGRAM_BOT_USERNAME=wandoratour_bot
TELEGRAM_WEBHOOK_SECRET=$(openssl rand -hex 24)

npm run api               # server ishlab turishi kerak
npm run telegram:webhook  # setWebhook
```

4. Kanalga video tashlang — 3–10 soniyada `/reels` da paydo bo‘ladi.

Texnik tafsilotlar: video Bot API orqali yuklab olinadi (`getFile`) va
`MEDIA_DIR` (sukut: `media/reels`) ga saqlanadi, saytga esa `/media/reels/<fayl>`
sifatida beriladi (Range so‘rovlari bilan). Hajm chegarasi — `MAX_VIDEO_MB`
(sukut 20 MB, Telegram Bot API chegarasi). Bir post ikki marta qo‘shilmaydi
(`operator_id` + `telegram_message_id` unikal). Fayllar diskda turadi, shuning
uchun API doimiy diskli hostingda ishlashi kerak; `media/` gitga tushmaydi.

## Vercel

Sayt va API bitta Vercel loyihasida ishlaydi: `dist/` — statik build,
`api/index.mjs` — `server/api.mjs` routerini o‘raydigan yagona Vercel funksiyasi
(`vercel.json`dagi `/api/(.*)` rewrite orqali barcha `/api/*` yo‘llari shu yerga keladi).

```bash
cp vercel.env.example vercel.env   # qiymatlarni to‘ldiring
npm run vercel:env -- --dry        # nimasi yuborilishini ko‘rish
npm run vercel:env                 # barcha env’larni qo‘shadi (prod+preview+dev)
npx vercel --prod                  # deploy
```

- `vercel.env` gitga tushmaydi; `vercel.env.example` — izohli namuna.
- Skript `vercel` CLI’dan foydalanadi: avval `npx vercel login` va
  `npx vercel link` (loyiha papkasini ulash).
- Qo‘lda ham qo‘shish mumkin: Vercel → Project → **Settings → Environment
  Variables** → har bir nom uchun qiymat (Production, Preview, Development).
- Vercel’da API ham ishlaydi: `DATABASE_URL` (Neon) yetarli — videolar va
  rasmlar bazadagi `media_blobs` jadvalida saqlanadi va `/api/media?id=...`
  orqali Range bilan beriladi. `BLOB_READ_WRITE_TOKEN` bo‘lsa, fayllar
  avtomatik Vercel Blob’ga ketadi; lokarda esa disk (`MEDIA_DIR`) ishlatiladi.
- `TELEGRAM_ADMIN_IDS` — botga video/rasm yuklay oladigan Telegram akkauntlar
  (vergul bilan user id). Bo‘sh bo‘lsa cheklov yo‘q; prodda to‘ldiring.
- `VITE_*` qiymatlar build vaqtida singadi: o‘zgartirsangiz qayta deploy qiling.
- `npm run telegram:webhook` ni deploy’dan keyin, `PUBLIC_API_URL` bilan bajaring.

### Sxema o‘zi qo‘llanadi

`DATABASE_URL` qo‘shilgandan keyin bo‘sh Neon bazasi ham ishlaydi: birinchi
`/api/...` so‘rovi `server/schema.mjs` orqali sxemani yaratadi (idempotent).
`db/schema.sql` o‘zgarsa `npm run schema:sync` bilan `server/schema-sql.mjs` ni
yangilang (Vercel funksiyasi faylni emas, modulni o‘qiydi).

### Brauzerdan sozlash (terminal shart emas)

Loyiha lokalda bo‘lmasa ham shu yo‘l bilan ishga tushiriladi — GitHub’ga
push bo‘lgan har bir commit Vercel’da avtomatik deploy bo‘ladi:

1. **Vercel → Settings → Environment Variables** — faqat ikkita qiymat:
   `DATABASE_URL` (Neon, pooled) va `TELEGRAM_BOT_TOKEN`. Saqlagach
   **Deployments → … → Redeploy**.
2. **Sayt → /admin → Sozlamalar → «Ulanish holati»**:
   - yashil/yashil bo‘lsa baza va bot ulangan;
   - **«Webhook’ni ulash»** — Telegram webhook’ni shu saytga bog‘laydi;
   - **«Bazani nolga tushirish»** — `RESET` deb yozib tasdiqlanadi (reels,
     layklar, izohlar o‘chadi, operatorlar qoladi).
   - Tugmalar `STUDIO_KEY` bilan himoyalangan: kalitni shu kartadagi
     «Studiya kaliti» maydoniga kiritasiz (brauzerda saqlanadi).

API’da shu amallar: `GET /api/admin/status`, `POST /api/admin/reset`
(`{confirm:"RESET", operators?:bool}`) va `POST /api/admin/webhook`
(`x-studio-key` sarlavhasi bilan).

## Structure

```
src/
  App.jsx              host switch (site/admin), routes, scroll handling, shell
  pages/               Home, Tours, Destination, News, Reels, Travelers, Studio, Wishlist, Profile, Auth
  admin/               AdminApp shell + dashboard, applications, customers, settings
  components/          cards, carousel, header/footer, sheets, reels, reviews, travellers
  store/AppContext.jsx wishlist, posts, users, applications, admin + localStorage
  lib/publish.js       channel text, share link, publish endpoint client
  data/travel.js       destinations, tours, helpers
  data/news.js         seeded channel posts + date formatting
  data/reels.js        vertical reel clips, posters, captions, likes
  data/reelComments.js seeded comments per reel
  data/travelers.js    seeded “kim qayerga” feed + status labels
  data/reviews.js      seeded ratings and comments per destination
  hooks/usePageTitle.js
  hooks/useReels.js    Neon’dan reels, xato bo‘lsa demo lentaga qaytadi
  lib/reelsApi.js      /api/reels klienti (sessiya, layk, izoh)
server/api.mjs         Neon reels + operators + Telegram publish (PORT 8787)
server/reels.mjs       reels so‘rovlari (layk/izoh hisoblari jadvaldan)
server/operators.mjs   operatorlar CRUD, kanal bo‘yicha qidirish
server/telegram-ingest.mjs  kanal posti → video yuklab olish → reels
server/set-webhook.mjs setWebhook (npm run telegram:webhook)
server/db.mjs          pg pool, DATABASE_URL
server/seed.mjs        sxema + demo klip va operatorlar
server/publish.mjs     faqat Telegram publish (eski buyruq uchun)
server/posts.mjs       kanaldan/botdan tushgan rasmlar — "Yangiliklar"
server/media.mjs       video/rasm saqlash: Blob, baza (bytea) yoki disk
api/index.mjs          Vercel funksiyasi (server/api.mjs routeri)
scripts/vercel-env.mjs vercel.env → Vercel env’lari
vercel.json            build, funksiya va SPA rewrite
vercel.env.example     Vercel uchun env namunasi
db/schema.sql          operators, reels, reel_likes, reel_comments, posts, media_blobs
media/reels/           operatorlardan tushgan videolar (gitga tushmaydi)
public/
  brand/               Wandora Tour logo (dark, light, mark)
  images/              photography used across the app
  flags/               country flags (SVG)
  icons/               installable app icons
  manifest.webmanifest
.env.example           muhit o‘zgaruvchilari namunasi (izohlar bilan)
docs/ARXITEKTURA.md    papka, marshrut, ma’lumot oqimi, env va deploy
```

## Language

All copy — pages, cards, sheets, empty states, page titles and the PWA manifest —
is in Uzbek. Travel data lives in `src/data/travel.js`; edit that file to change
destinations, tours or prices.

## Notes

The trips, prices, reviews and guides are fictional demo content. Photography is
included for demonstration; the Bali hero was generated for this project and the
rest comes from public travel photography sources — check licences before any
commercial use.
