# Loyiha arxitekturasi

Wandora Tour — bitta React (Vite) kod bazasidan yig‘iladigan, lekin uch xil
yuzada ishlaydigan sayt:

1. **Telefonda** — ilova ko‘rinishi (tab bar, sheet oynalar, swipe karusel).
2. **Kompyuterda** — oddiy sayt (sticky header, hero, grid, footer).
3. **Admin panel** — `admin.wandoratour.uz` yoki `/admin` orqali ochiladi.

Bu hujjat papkalar, marshrutlar, ma’lumot oqimi va env sozlamalarini tushuntiradi.

---

## 1. Bir qarashda

| Qatlam | Texnologiya | Vazifa |
| --- | --- | --- |
| Ko‘rinish | React 18 + Tailwind CSS 3 | sahifalar, komponentlar, responsive shell |
| Routing | React Router 6 | SPA marshrutlari, scroll boshqaruvi |
| Ma’lumot (demo) | `src/data/*.js` + `localStorage` | yo‘nalishlar, postlar, akkaunt, arizalar |
| Ma’lumot (reels) | Neon Postgres + `pg` | layk, izoh, klip qatorlari |
| Build | Vite 5 | dev server, `dist/` yig‘ish, `VITE_*` env |
| Server | Node `http` | Neon reels API + Telegram kanalga post |

Muhim tamoyil: **brauzerda maxfiy kalit yo‘q**. `DATABASE_URL` va bot tokeni
faqat serverda (`server/api.mjs`) turadi. Baza ulanmagan payt sayt demo lenta
bilan ishlaydi — server umuman shart emas.

---

## 2. Papka strukturasi

```text
.
├─ index.html                # <head>: title, favicon, manifest, OG teglar
├─ vite.config.js            # React plugin, host/allowedHosts, 5173 port
├─ tailwind.config.js        # brand ranglar, shrift, soyalar
├─ postcss.config.js
├─ .env.example              # env namunasi (gitga tushadi)
├─ .env                      # sizning qiymatlaringiz (gitga tushmaydi)
│
├─ src/
│  ├─ main.jsx               # React root + BrowserRouter + AppProvider
│  ├─ App.jsx                # host switch (site/admin), routes, header/footer
│  ├─ index.css              # Tailwind qatlamlari, global stillar
│  │
│  ├─ pages/                 # sayt sahifalari
│  │  ├─ Home.jsx            # mobil greeting + desktop hero
│  │  ├─ Tours.jsx           # katalog, filtr, saralash
│  │  ├─ Destination.jsx     # yo‘nalish detali + ariza oqimi
│  │  ├─ News.jsx            # kanal postlari
│  │  ├─ Studio.jsx          # kontent studiyasi (post yozish)
│  │  ├─ Wishlist.jsx        # saqlanganlar
│  │  ├─ Profile.jsx         # akkaunt + arizalar tarixi
│  │  └─ Auth.jsx            # kirish/ro‘yxatdan o‘tish + OTP
│  │
│  ├─ admin/                 # admin panel (alohida shell)
│  │  ├─ AdminApp.jsx        # login, sidebar, section switch
│  │  ├─ AdminLogin.jsx      # demo email/parol
│  │  ├─ Dashboard.jsx       # bugungi ko‘rsatkichlar
│  │  ├─ Applications.jsx    # arizalar inbox, status, CSV, drawer
│  │  ├─ UsersSection.jsx    # mijozlar
│  │  ├─ SettingsSection.jsx # kanal va demo sozlamalari
│  │  └─ status.js           # status nomlari/ranglari
│  │
│  ├─ components/            # qayta ishlatiladigan UI
│  │  ├─ DesktopHeader.jsx, DesktopFooter.jsx
│  │  ├─ BottomTabBar.jsx, MobileSearchBar.jsx
│  │  ├─ DestinationCard.jsx, TourCard.jsx, PostCard.jsx
│  │  ├─ BookingSheet.jsx    # ariza formasi (sheet)
│  │  ├─ FiltersSheet.jsx, FilterChips.jsx
│  │  ├─ HeartButton.jsx, Logo.jsx, Flag.jsx, SmartImage.jsx
│  │  ├─ ReelCard.jsx, ReelsFeed.jsx
│  │  ├─ ReviewsSection.jsx, TravelerCard.jsx
│  │
│  ├─ store/AppContext.jsx   # yagona store: saved, posts, users, arizalar...
│  ├─ lib/publish.js         # kanal matni, share link, endpoint klienti
│  ├─ data/travel.js         # yo‘nalishlar, turlar, narxlar, yordamchilar
│  ├─ data/news.js           # boshlang‘ich postlar, sana formatlash
│  ├─ data/reels.js          # reel videolari, poster, tavsif, layklar
│  ├─ data/reelComments.js   # reels uchun boshlang‘ich izohlar
│  ├─ data/travelers.js      # “kim qayerga” seed lentasi, statuslar
│  ├─ data/reviews.js        # yo‘nalishlar bo‘yicha seed izohlar
│  ├─ hooks/usePageTitle.js  # "Wandora Tour — <sahifa>"
│  ├─ hooks/useReels.js      # Neon’dan reels, xato bo‘lsa demo
│  └─ lib/reelsApi.js        # /api/reels klienti
│
├─ api/index.mjs            # Vercel funksiyasi → server/api.mjs routeri
├─ vercel.json               # build, funksiya, SPA rewrite
├─ vercel.env.example        # Vercel env namunasi
├─ scripts/vercel-env.mjs    # vercel.env → Vercel env’lari
│
├─ server/
│  ├─ api.mjs                # reels + operatorlar + Telegram (PORT 8787)
│  ├─ reels.mjs              # so‘rovlar: layk/izoh hisoblari jadvaldan
│  ├─ operators.mjs          # operatorlar CRUD, kanal → operator
│  ├─ telegram-ingest.mjs    # kanal posti → video → reels
│  ├─ set-webhook.mjs        # npm run telegram:webhook
│  ├─ db.mjs                 # pg pool, DATABASE_URL
│  ├─ media.mjs              # video/rasm: Blob, baza (bytea) yoki disk
│  ├─ posts.mjs              # rasm → post ("Yangiliklar")
│  ├─ seed.mjs               # sxema + demo klip seed
│  ├─ telegram.mjs           # kanalga yuborish
│  └─ publish.mjs            # faqat publish (eski buyruq)
│
├─ db/schema.sql             # operators, reels, reel_likes, reel_comments
├─ media/reels/              # operator videolari (gitga tushmaydi)
│
├─ public/
│  ├─ brand/                 # logo: to‘liq, light, mark (SVG + PNG)
│  ├─ images/                # sayt fotografiyalari
│  ├─ reels/                 # 9:16 mp4 kliplar (reels lentasi)
│  ├─ flags/                 # davlat bayroqlari
│  ├─ icons/                 # PWA ikonkalari
│  ├─ favicon.svg, favicon.png
│  ├─ manifest.webmanifest
│  └─ _redirects             # Netlify SPA fallback
│
└─ docs/                     # preview rasmlari va shu hujjat
```

**Qoida:** sahifa — `pages/`, qayta ishlatiladigan qism — `components/`, global
holat — `store/`, sof funksiyalar — `lib/`, kontent — `data/`. Yangi kod shu
chegaralarga tayansin.

---

## 3. Marshrutlar

| URL | Fayl | Izoh |
| --- | --- | --- |
| `/` | `pages/Home.jsx` | mobil greeting yoki desktop hero |
| `/tours` | `pages/Tours.jsx` | barcha safarlar, filtr + sort |
| `/destinations/:slug` | `pages/Destination.jsx` | galereya, ma’lumot, ariza |
| `/news` | `pages/News.jsx` | kanal postlari |
| `/reels` | `pages/Reels.jsx` | vertikal reels oqimi + viewer |
| `/travelers` | `pages/Travelers.jsx` | kim qayerga yo‘l olgan |
| `/studio` | `pages/Studio.jsx` | post yozish va chop etish |
| `/wishlist` | `pages/Wishlist.jsx` | saqlangan yo‘nalishlar |
| `/profile` | `pages/Profile.jsx` | akkaunt, arizalar |
| `/kirish` | `pages/Auth.jsx` | kirish/ro‘yxat + OTP |
| `/admin` (yoki `admin.*` host) | `admin/AdminApp.jsx` | admin shell |
| `*` | `pages/Home.jsx` | noma’lum URL → bosh sahifa |

Admin panel ichidagi bo‘limlar URL emas, `AdminApp` state’i orqali almashadi.
`admin.` bilan boshlanadigan har qanday host avtomatik admin shellni ko‘rsatadi.

---

## 4. Ma’lumot oqimi

```text
data/travel.js ──► sahifalar ──► AppContext ──► localStorage
                                      │
                                      ├─ arizalar ──► Profile / Admin
                                      └─ postlar  ──► News / Studio

Studio ──► lib/publish.js ──► POST /api/publish ──► Telegram Bot API
```

### 4.1. Statik kontent

- `src/data/travel.js` — yo‘nalishlar, turlar, narxlar, davomiylik, reyting.
- `src/data/news.js` — boshlang‘ich postlar va sana formatlash.
- Narx yoki tavsifni o‘zgartirish uchun faqat shu fayllar tahrirlanadi.

### 4.2. `AppContext` — yagona store

`src/store/AppContext.jsx` quyidagi holatlarni saqlaydi va `localStorage` bilan
sinxronlaydi:

| Kalit | Nima saqlanadi |
| --- | --- |
| `wandora:saved` | saqlangan yo‘nalishlar (slug ro‘yxati) |
| `wandora:posts` | studioda yozilgan postlar |
| `wandora:channel` | kanal nomi va handle |
| `wandora:users` | ro‘yxatdan o‘tgan akkauntlar |
| `wandora:session` | faol sessiya (demo) |
| `wandora:applications` | barcha arizalar |
| `wandora:reviews` | yo‘nalish izohlari va reytinglari |
| `wandora:admin` | admin sessiyasi (demo) |

### 4.3. Kirish va OTP (demo)

1. `/kirish` — ism, email, telefon.
2. 6 xonali kod ekranda ko‘rsatiladi (SMS yuborilmaydi), 5 daqiqa amal qiladi.
3. Tasdiqlangach akkaunt `wandora:users` ga, sessiya `wandora:session` ga yoziladi.
4. Ariza formasi shu akkauntdan ism/telefon/emailni oldindan to‘ldiradi.

### 4.4. Ariza (application)

```js
{
  id, name, email, phone, tripTitle, destination, date, guests, total, note,
  status: "new" | "contacted" | "confirmed" | "cancelled",
  adminNote, createdAt, statusUpdatedAt, userId
}
```

Ariza `wandora:applications` ga tushadi, profilda va admin inboxda darhol
ko‘rinadi. To‘lov demoda yo‘q — operator qo‘ng‘iroq qilib tasdiqlaydi.

### 4.5. Post va Telegram

- `lib/publish.js` matnni yig‘adi (`channelMessage`), share link yasaydi.
- `VITE_TELEGRAM_ENDPOINT` bo‘lsa — `POST { channel, text, photoUrl, siteUrl }`.
- Endpoint bo‘lmasa — **demo rejim**: post saytga chiqadi, matn nusxalanadi.
- Server tokenni `.env` dan oladi, brauzerga hech qachon qaytarmaydi.

### 4.6. Izohlar va reyting

- `src/data/reviews.js` — boshlang‘ich izohlar (har bir yo‘nalish uchun).
- Yangi izoh `AppContext.addReview({ slug, name, rating, text })` orqali
  `wandora:reviews` ga yoziladi.
- `ReviewsSection` o‘rtacha ball, izohlar soni va oxirgi izohlarni ko‘rsatadi;
  forma hisobsiz ham ishlaydi, foydalanuvchi kirgan bo‘lsa ism oldindan to‘ladi.

### 4.7. Reels

- `src/data/reels.js` — mp4 manzili (`video`), poster, tavsif, muallif, layklar,
  izohlar soni. Kliplar `public/reels/*.mp4` (720×1280, ~7 s, ovozsiz).
- `ReelsFeed` — Instagram uslubidagi to‘liq ekran lenta: har bir slayd bitta
  ekran (`snap-y snap-mandatory`), faqat ko‘rinib turgan video o‘ynaydi,
  qolganlari pauza va boshiga qaytadi. Ovoz sukut bo‘yicha o‘chiq.
- Boshqaruv: vertikal scroll yoki `↑`/`↓`, `Space` pauza, `Esc` izohlarni
  yopadi; mobil uchun bitta tap pauza, qo‘sh tap layk (yurak animatsiyasi).
- O‘ng paneldagi tugmalar: layk, izohlar (bottom sheet), ulashish (havola
  nusxalanadi), saqlash, yo‘nalish sahifasi. `Kuzatish` holati lokal.
- `?start=<reel-id>` havolasi lentani shu reelga olib keladi (bosh sahifadagi
  `ReelCard` shu manzilga o‘tadi), scroll paytida manzil `replaceState` bilan
  yangilanadi.
- `/reels` sahifasida footer va ortiqcha padding yo‘q — lenta butun ekran.
- Yuqoridagi `DEMO` belgisi faqat baza ulanmagan paytda ko‘rinadi.

**Manba: Neon yoki demo.** `useReels()` `GET /api/reels` ni chaqiradi:

| Holat | Nima ko‘rinadi | Hisoblar |
| --- | --- | --- |
| `source: "neon"` | bazadagi qatorlar | jadvaldan: `count(*)` layk/izoh, yangi klipda 0 |
| `source: "demo"` | `src/data/reels.js` | demodagi raqamlar, `DEMO` belgisi |
| `source: "offline"` | demo lenta | API javob bermasa ham sahifa ochiladi |

- Layk — sessiya bo‘yicha (`reel_likes` PK `(reel_id, session_id)`), ya’ni bir
  qurilma bir klipga bir marta bosadi. Sessiya `wandora:session-id` da.
- Izohlar `reel_comments` ga yoziladi; soni har safar `count(*)` bilan olinadi.
- `POST /api/reels` studiya uchun: yangi qator **0 layk, 0 izoh** bilan tug‘iladi.
- Baza bo‘sh bo‘lsa lenta “Hozircha reel yo‘q → Studiyaga o‘tish” ni ko‘rsatadi.
- Seed: `npm run db:seed` (statistika 0), `npm run db:seed -- --demo` (demo izohlar).
### 4.7.1. Operator kanallari → reels

Har bir tur operatorining o‘z Telegram kanali bor. Bot kanalda administrator
bo‘lsa, kanalga tashlangan video avtomatik lentaga tushadi:

```
operator kanali → Telegram webhook → POST /api/telegram
   → chat.username bo‘yicha operator topiladi
   → getFile + /file/bot... → MEDIA_DIR ga saqlanadi
   → reels qatori (operator_id, telegram_message_id) bilan yoziladi
   → /reels da birinchi bo‘lib ko‘rinadi (0 layk)
```

- **Webhook o‘zi ulanadi.** Birinchi `/api/status`, `/api/health` yoki
  `/api/bot` so‘rovi `getWebhookInfo` → kerak bo‘lsa `setWebhook` qiladi
  (`ensureWebhook`, jarayon davomida keshlanadi). Storage yo‘qligi webhook’ni
  to‘xtatmaydi.
- **Ruxsat.** Shaxsiy chatda faqat `TELEGRAM_ADMIN_IDS` (vergul bilan user id) dagi
  akkauntlar yuklay oladi. Ro‘yxat bo‘sh bo‘lsa cheklov qo‘llanmaydi — prodda
  doim to‘ldirilgan bo‘lishi kerak. Begona odam `/start` bossa faqat qisqa
  ma’lumot oladi (`ignored: not_admin`), saytga hech narsa tushmaydi.
- **`/start` → Mini App.** Uzun matn o‘rniga qisqa “🚀 Wandora Tour” xabari va
  inline tugmalar: **Boshlash** (`web_app`, saytni Mini App sifatida ochadi) va
  “Saytni brauzerda ochish” (`url`). `web_app` rad etilsa — oddiy havola bilan
  qayta yuboriladi. Chat menyu tugmasi ham `setChatMenuButton` bilan
  “Boshlash” qilib o‘rnatiladi (`GET /api/bot` → `menu`).
- **Shaxsiy chat.** Botga tashlangan **video → reels**, **rasm → post**
  (`posts`, saytning “Yangiliklar” bo‘limi). `/start`, `/help` yoki oddiy
  matnga bot qisqa yo‘riqnoma yuboradi. Fayl qabul qilinganda chatda havola
  bilan tasdiq yoziladi. Shaxsiy chatdagi fayl standart operatorga
  (`DEFAULT_OPERATOR_CHANNEL` yoki birinchi operator) bog‘lanadi; operator
  bo‘lmasa muallif — “Wandora Tour”.
- **O‘z kanalimiz.** `TELEGRAM_CHANNEL_ID` / `TELEGRAM_CHANNEL` /
  `VITE_TELEGRAM_CHANNEL` da ko‘rsatilgan kanal operatorlar jadvalida bo‘lmasa
  ham qabul qilinadi (standart operator nomi bilan).
- **Ro‘yxatdan o‘tgan kanallar.** Noma’lum kanaldan kelgan post e’tiborsiz
  qoldiriladi (`ignored: operator_not_registered`) va Telegram’ga 200 qaytadi.
- **Dublikat yo‘q.** `(operator_id, telegram_message_id)` unikal indeks.
- **Jurnal.** Har bir webhook hodisasi `bot_events` jadvaliga yoziladi
  (`kind`, `status`, `chat_id`). `GET /api/bot` oxirgi 5 tasini `events`/
  `lastEvent` sifatida qaytaradi — bot xabar qabul qilganini shu yerdan
  ko‘rish mumkin (Vercel loglarini ochish shart emas).
- **Xavfsizlik.** `X-Telegram-Bot-Api-Secret-Token` `TELEGRAM_WEBHOOK_SECRET`
  bilan solishtiriladi; mos kelmasa 401. Webhook butunlay o‘chirilgan bo‘lsa 503.
- **Media.** Uch haydovchi: `blob` (Vercel Blob), `db` (Postgres `media_blobs`,
  `DATABASE_URL` bo‘lsa sukut) va `disk` (`MEDIA_DIR`, lokal). `db` va `disk`
  fayllari Range bilan beriladi (206), shuning uchun iOS Safari ham ijro etadi.
  `db` haydovchisida fayl `/api/media?id=<nom>` orqali, bo‘lak 4 MB dan oshmaydi.
  `MEDIA_DRIVER=blob|db|disk` bilan majburlash mumkin.
- **Chegaralar.** `MAX_VIDEO_MB` (sukut 20 MB — Bot API yuklab olish chegarasi),
  bir IP uchun yozuv limiti.
- **Attributsiya.** Reelsda operator nomi, `BadgeCheck` va `@kanal` havolasi
  ko‘rinadi; `source: "telegram"` bo‘lgani uchun layk/izoh baribir 0 dan boshlanadi.
- **Admin UI.** `/admin` → *Operatorlar*: qo‘shish, o‘chirish, kanal holati,
  webhook ko‘rsatmalari. `STUDIO_KEY` qo‘yilgan bo‘lsa `X-Studio-Key` talab
  qilinadi (admin panelda kalit maydoni bor).
- Fayllar diskda: API doimiy diskli hostingda ishlashi kerak (yoki `MEDIA_DIR` ni
  volume/CDN’ga ko‘rsatish). `media/` gitga tushmaydi.

### 4.8. Sayohatchilar lentasi

- `src/data/travelers.js` — demo sayohatchilar (ism, shahar, yo‘nalish, sana,
  holat).
- Joriy foydalanuvchining `slug` li arizalari lentaga birinchi bo‘lib qo‘shiladi.
- Telefon va email hech qachon chiqarilmaydi; faqat ism, yo‘nalish va sana.

---

## 5. Env o‘zgaruvchilari

### 5.1. Qoidalar

- `.env.example` — gitda, qiymatsiz namuna. `.env` — lokal, gitga tushmaydi.
- `VITE_` prefiksli qiymatlar **build vaqtida** kodga singadi va brauzerda
  ko‘rinadi. Ularga token, parol, API secret yozmang.
- Maxfiy qiymatlar faqat serverda: `TELEGRAM_BOT_TOKEN` va hokazo.
- Envni o‘zgartirgach dev serverni qayta ishga tushiring; productionda qayta
  `npm run build` qiling.

### 5.2. Hozir ishlatiladiganlar

**Brauzer (Vite):**

| Nomi | Majburiy? | Misol | Vazifa |
| --- | --- | --- | --- |
| `VITE_TELEGRAM_ENDPOINT` | yo‘q | `http://localhost:8787/api/publish` | bo‘sh bo‘lsa studiya demo rejimda |
| `VITE_TELEGRAM_CHANNEL` | yo‘q | `@wandoratour` | studiyadagi standart kanal |
| `VITE_TELEGRAM_URL` | yo‘q | `https://t.me/wandoratour` | navbar, footer va reels dagi guruh havolasi |
| `VITE_API_URL` | yo‘q | `https://api.wandoratour.uz` | API boshqa domenda bo‘lsa; bo‘sh bo‘lsa `/api` |
| `VITE_MEDIA_URL` | yo‘q | `https://cdn.wandoratour.uz` | `/media/reels` boshqa domenda bo‘lsa |

**Server (Node):**

| Nomi | Majburiy? | Misol | Vazifa |
| --- | --- | --- | --- |
| `PORT` | yo‘q | `8787` | API va publish server porti |
| `DATABASE_URL` | yo‘q | `postgresql://...neon.tech/neondb?sslmode=require` | Neon reels bazasi; bo‘sh bo‘lsa demo |
| `POSTGRES_URL` | yo‘q | — | Neon/Vercel integratsiyasi beradigan muqobil nom |
| `STUDIO_KEY` | yo‘q | uzun tasodifiy matn | reels/operator yozuvlari uchun `X-Studio-Key` |
| `TELEGRAM_BOT_USERNAME` | yo‘q | `wandoratour_bot` | admin panelidagi “botni admin qiling” havolasi |
| `TELEGRAM_WEBHOOK_SECRET` | **ha** | `openssl rand -hex 24` | webhook imzosi |
| `PUBLIC_API_URL` | yo‘q | `https://api.wandoratour.uz` | `npm run telegram:webhook` manzili |
| `MEDIA_DIR` | yo‘q | `media/reels` | operator videolari saqlanadigan papka |
| `MEDIA_URL_PATH` | yo‘q | `/media/reels` | shu fayllarning saytdagi yo‘li |
| `MAX_VIDEO_MB` | yo‘q | `20` | klip hajmi chegarasi |
| `WRITE_LIMIT_PER_MIN` | yo‘q | `60` | bir IP uchun yozuv amallari chegarasi |
| `TELEGRAM_BOT_TOKEN` | yo‘q | `123456:ABC...` | BotFather tokeni (publish uchun) |
| `TELEGRAM_CHANNEL_ID` | yo‘q | `@wandoratour` | standart kanal |
| `TELEGRAM_TEAM_CHAT_ID` | yo‘q | `-1001234567890` | jamoa guruhi — tur takliflari shu yerdan |
| `TELEGRAM_TOPIC_ID` | yo‘q | `7` | guruhdagi topik (topic) id’si |
| `ALLOWED_ORIGIN` | yo‘q | `https://wandoratour.uz` | CORS origin (`*` — lokal) |
| `ENV_FILE` | yo‘q | `.env.production` | boshqa env faylini o‘qish |

### 5.3. Keyingi bosqichda qo‘shiladiganlar

Bular hozir kodda **yo‘q** — real backendga o‘tishda kerak bo‘ladi:

| Nomi | Qayerda | Vazifa |
| --- | --- | --- |
| `VITE_SITE_URL` | brauzer | kanonik domen (share/OG linklar) |
| `DATABASE_URL` (akkauntlar) | server | hozircha faqat reels jadvallari uchun ishlatiladi |
| `SESSION_SECRET` | server | httpOnly sessiya imzosi |
| `SMS_API_KEY`, `SMS_SENDER` | server | haqiqiy OTP yuborish |
| `S3_*` / `UPLOAD_*` | server | rasm yuklash |
| `VITE_TELEGRAM_BOT_USERNAME` | brauzer | Telegram Login Widget |
| `TELEGRAM_GROUP_ID` | server | guruhdan rasm/reel qabul qilish |
| `TELEGRAM_WEBHOOK_SECRET` | server | webhook imzosini tekshirish |

---

## 6. Ishga tushirish

```bash
cp .env.example .env      # qiymatlarni to‘ldiring (yoki bo‘sh qoldiring)
npm install
npm run dev               # http://localhost:5173
npm run build             # dist/
npm run preview           # dist ni 4173 da ko‘rsatadi
```

Telegram bilan:

```bash
# .env ichida TELEGRAM_BOT_TOKEN va TELEGRAM_CHANNEL_ID
npm run publish           # http://0.0.0.0:8787/api/publish

# .env ichida VITE_TELEGRAM_ENDPOINT=http://localhost:8787/api/publish
npm run dev
```

Production build:

```bash
VITE_TELEGRAM_ENDPOINT=https://api.wandoratour.uz/api/publish npm run build
```

---

## 7. Deploy

1. `npm run build` → `dist/` ni statik hostingga (Netlify/Vercel/CDN) yuklang.
2. SPA fallback: `public/_redirects` (`/* /index.html 200`) yoki Vercel rewrite.
3. `admin.wandoratour.uz` ni **o‘sha** `dist/` ga ulang (alohida build yo‘q).
4. `server/api.mjs` ni Node xizmatiga qo‘ying (HTTPS, `ALLOWED_ORIGIN` — sayt
   domeni, `DATABASE_URL` va token — hosting secret’i). Reels boshqa domenda
   bo‘lsa, build vaqtida `VITE_API_URL` bering va CORS’ni shu domenga sozlang.
5. Har muhit uchun alohida `.env`; build vaqtidagi `VITE_*` ni CI secret’idan
   bering.

---

### 7.1. Vercel

Bitta loyiha: statik `dist/` + `api/index.mjs` funksiyasi. Funksiya
`server/api.mjs` dagi `handleRequest` ni chaqiradi — lokal `npm run api` bilan
bir xil router, bir xil env nomlari.

| Qatlam | Vercel’da | Izoh |
| --- | --- | --- |
| Sayt | `dist/` | `npm run build`, SPA rewrite `/*` → `index.html` |
| API | `api/index.mjs` | `/api/(.*)` rewrite, `maxDuration: 30`, Node runtime |
| Baza | Neon | `DATABASE_URL` (Neon “pooled” satri) |
| Video/rasm | Postgres yoki Blob | `DATABASE_URL` bo‘lsa `media_blobs` (bytea), `BLOB_READ_WRITE_TOKEN` bo‘lsa Vercel Blob; lokarda disk |

Env’larni yuklash:

```bash
cp vercel.env.example vercel.env   # to‘ldiring
npm run vercel:env                 # production + preview + development
```

Skript `vercel env add <nom> <muhit> --force` ni chaqiradi, ya’ni Vercel →
Settings → Environment Variables bo‘limida hamma nom ko‘rinadi. `VITE_*`
qiymatlar build vaqtida olinadi — o‘zgartirgandan keyin qayta deploy kerak.
`MAX_VIDEO_MB`, `ALLOWED_ORIGIN`, `STUDIO_KEY` kabi qiymatlar API funksiyasida
o‘qiladi.

Muhim: serverless funksiyada fayl tizimi doimiy emas. Shuning uchun kanal
videolari yo bazada (`media_blobs`, `DATABASE_URL` bilan avtomatik), yo
Vercel Blob’da (`BLOB_READ_WRITE_TOKEN`) saqlanadi — Blob shart emas.
Webhook o‘zi ulanadi (`/api/status`, `/api/bot` birinchi so‘rovi).

**Terminalsiz yo‘l.** Repo GitHub’da, loyiha Vercel’da ulangan bo‘lsa har bir
push avtomatik deploy bo‘ladi — lokal nusxa shart emas. Faqat `DATABASE_URL`
va `TELEGRAM_BOT_TOKEN` Vercel dashboardida (Settings → Environment Variables)
kiritiladi; qolgan amallar saytning o‘zida:

| Amal | Manzil | Himoya |
| --- | --- | --- |
| Holat (baza, bot, Blob, webhook, sonlar) | `GET /api/admin/status` | ochiq (sir yo‘q) |
| Webhook ulash | `POST /api/admin/webhook` | `x-studio-key` |
| Bazani nolga tushirish | `POST /api/admin/reset` `{confirm:"RESET"}` | `x-studio-key` |

Admin → Sozlamalar → «Ulanish holati» kartasi shu uchta yo‘lakni tugma qilib
beradi: «Webhook’ni ulash» va «Bazani nolga tushirish» (RESET deb yozib
tasdiqlanadi). `server/maintenance.mjs` dagi funksiyalar ham CLI
(`db:reset`, `telegram:webhook`), ham API uchun umumiy.

## 8. Yangi sahifa qo‘shish tartibi

1. `src/pages/Yangi.jsx` yarating (mavjud sahifadan shell/sectionlarni oling).
2. `src/App.jsx` ga `<Route path="/yangi" ... />` qo‘shing.
3. `usePageTitle("Yangi")` bilan tab sarlavhasini bering.
4. Navigatsiya: `DesktopHeader` (lg+), mobil sarlavha (logo + «Kirish») va `BottomTabBar`.
5. Ma’lumot kerak bo‘lsa — `data/` yoki `AppContext`; to‘g‘ridan-to‘g‘ri
   `localStorage` ga murojaat qilmang.
6. Mobil (≤1024px) va desktop ko‘rinishini alohida tekshiring.

---

## 9. Demo → production checklist

- [ ] Admin parolini va OTP ni serverga ko‘chirish (httpOnly sessiya, rol tekshiruvi).
- [ ] Ariza/akkaunt/postlarni umumiy bazaga yozish (hozir `localStorage`).
- [ ] `VITE_API_URL` va API klientini qo‘shish.
- [ ] OTP uchun haqiqiy SMS provayder.
- [ ] Rate limit, spam himoyasi, CSV eksportni serverda qilish.
- [ ] Rasm yuklashni object storage’ga o‘tkazish.
- [ ] `VITE_TELEGRAM_ENDPOINT` ni production API’ga, tokenni secret’ga qo‘yish.
