# Wandora Tour — audit hisoboti

**Sana:** 2026-yil dekabr · **Sayt:** <https://wandora-tour.vercel.app> · **Kod:** `mrsovoo/wandora-tour`

Bu hujjat sayt bo‘yicha o‘tkazilgan auditning yakuniy holati: nima tuzatildi, nima
qismiy, nima keyingi bosqichga qoldi va buning uchun kim nima qilishi kerak.
Har bir band uchun kod manzili ko‘rsatilgan — keyingi dasturchi darhol topadi.

---

## 1. Qisqa xulosa

| Yo‘nalish | Holat |
| --- | --- |
| Brend ikonkasi (favicon/PWA) | ✅ tuzatildi |
| Bo‘sh «Yangiliklar» bloki, bo‘sh holatlar | ✅ tuzatildi |
| Rasmlar (galereya takrori, kulrang quti) | ✅ tuzatildi |
| Footer’dagi bo‘sh havolalar (`href="#"`) | ✅ tuzatildi — 5 yangi sahifa |
| Bo‘rttirilgan raqamlar (28 mamlakat, 12k) | ✅ real katalogdan hisoblanadi |
| Qidiruv/filtr chuqurligi | ✅ tur tipi + davomiylik + narx |
| Narxlarni so‘mda ko‘rsatish | ✅ USD ↔ UZS almashtirgich |
| Tezkor aloqa (Telegram/telefon/pochta) | ✅ tur sahifasida va sahifa oxirida |
| Ishonch omillari (litsenziya, STIR, ofis) | 🟡 UI tayyor, **ma’lumot to‘ldirish kerak** (`src/data/company.js`) |
| Til tanlash (UZ / RU / EN) | ⏳ bosqich 2 — reja quyida |
| Onlayn to‘lov (Payme / Click / Uzum) | ⏳ bosqich 2 — reja quyida |
| Admin panel (`admin.wandoratour.uz`) | ⏳ bosqich 3 — mavjud poydevor + reja |
| Kunma-kun marshrut (itinerary) | ⏳ bosqich 2 (ma’lumot modeli kerak) |

---

## 2. Darhol tuzatilgan texnik va kontent xatolari

### 2.1. Brend ikonkasi noto‘g‘ri ko‘rinardi — ✅

Muammo: `favicon.svg` nisbati boshqa edi — ko‘k disk kvadratga tegib turardi va qush
qanotlari chetga yaqin kesilib ko‘rinardi.

- `public/favicon.svg` qayta chizildi: qorong‘i yumaloq kvadrat (`#101113`), ko‘k
  gradient disk va oq qush — `icon-512` bilan bir xil proporsiya (disk diametri ≈ 66%).
- Barcha raster ikonkalar **shu bitta SVG** dan render qilindi:
  `public/favicon.png` (64), `public/icons/apple-touch-icon.png` (180),
  `icon-192.png`, `icon-512.png`.
- Kesh yangilandi: `index.html` va `manifest.webmanifest` da `?v=4`.
- Natija: brauzer yorlig‘i, iOS bosh ekrani, Android PWA va Telegram havola
  ko‘rinishi bir xil.

> Logotip fayllari: `public/brand/wandora-logo.svg` (to‘liq lockup),
> `wandora-logo-light.svg` (qorong‘i fon uchun), `wandora-mark.svg` (faqat belgi).

### 2.2. Bosh sahifada bo‘sh turgan «Yangiliklar» bo‘limi — ✅

Kanalga hali post chiqmagan bo‘lsa, sarlavha va bo‘sh panjara turmasligi kerak.

- `src/pages/Home.jsx`: postlar bo‘lmasa mobil blok umuman render qilinmaydi,
  desktopda bo‘lim `hidden`.
- Bo‘lim o‘zi post paydo bo‘lishi bilan qaytadi — qo‘lda hech narsa qilish kerak emas.

### 2.3. Yuklanmagan va takrorlangan rasmlar — ✅

| Muammo | Sabab | Tuzatish |
| --- | --- | --- |
| `/images/santorini-domes.jpg` — `naturalWidth: 0` | pastda joylashgan rasm `loading="lazy"` bilan hali yuklanmagan edi | `SmartImage` da `priority` → `eager` + `fetchpriority="high"`; birinchi kartochka va hero shu rejimda |
| Bali galereyasida bir xil surat ikki marta | `gallery[0]` = `cover` edi, ya’ni yuqoridagi katta rasm bilan takrorlanardi | `cover` galereyadan chiqarildi (`src/pages/Destination.jsx`) |
| Uchinchi rasm kulrang quti | yuklanish paytida fon yo‘q edi | `SmartImage` endi gradient fon beradi va xato bo‘lsa singan ikonka ko‘rsatmaydi |

Galereya tartiblari: 3+ rasm — katta rasm + ikki yon surat; 2 rasm — yonma-yon;
1 rasm — bitta keng kadr. `src/data/travel.js` dagi galereyalar takrorlanmaydigan
qilib tozalandi.

### 2.4. Ishlaydigan footer havolalari — ✅

Avval `Maxfiylik`, `Shartlar` va 4 ta ijtimoiy ikonka `href="#"` edi; `Yordam markazi`,
`Bron shartlari`, `Sug‘urta`, `Bog‘lanish` — bitta `/profile` sahifasiga; `Bizning hikoya`,
`Mahalliy gidlar`, `Karyera` — `/#about` ga olib borardi.

Yangi sahifalar:

| Sahifa | Manzil | Nima bor |
| --- | --- | --- |
| Biz haqimizda | `/about` | hikoya, qadriyatlar, raqamlar, gidlar (#gidlar), karyera (#karyera), yuridik blok |
| Yordam markazi | `/yordam` | bron jarayoni (#bron), to‘lov (#tolov), bekor qilish (#bekor), sug‘urta va viza (#sugurta), FAQ |
| Bog‘lanish | `/boglanish` | Telegram, telefon/pochta (to‘ldirilganda), ofis va ish vaqti |
| Maxfiylik siyosati | `/maxfiylik` | qanday ma’lumot, nima uchun, huquqlar, aloqa |
| Ommaviy oferta | `/shartlar` | umumiy qoidalar, bron, to‘lov, bekor qilish, javobgarlik |

- `src/components/DesktopFooter.jsx` — havolalar shu sahifalarga (anchor bilan).
- `src/components/MobileFooter.jsx` — **yangi**: mobil sahifalarda ham to‘liq footer
  (avval faqat pastdagi tab bar bor edi).
- Ijtimoiy ikonkalar faqat **haqiqiy manzil** bo‘lsa ko‘rinadi (`src/data/company.js`).
  Hozir Telegram ko‘rinadi; Instagram/YouTube/Facebook qo‘shilishi bilan o‘zi chiqadi.

### 2.5. Bo‘sh holat kartochkalari markazda emas — ✅

`/news` va `/wishlist` dagi bo‘sh holat kartochkalari `max-w-[560px]` bilan chapga
siqilib turardi — `mx-auto` qo‘shildi (`src/pages/News.jsx`, `src/pages/Wishlist.jsx`).
`/tours` dagi «mos safar yo‘q» holati ham markazga tekislandi.

---

## 3. Funksional va UX yaxshilanishlar

### 3.1. Haqiqatga mos raqamlar — ✅

«28 mamlakat · 120+ marshrut · 12 400 sayohatchi» o‘rniga qiymatlar **katalogdan**
hisoblanadi (`src/pages/Home.jsx`):

```js
const countries = new Set(destinations.map((d) => d.country));   // 8
tours.length                                                     // 10
destinations.reduce((s, d) => s + d.reviews, 0)                  // sharhlar yig‘indisi
```

- hero statistikasi: mamlakatlar, tayyor marshrutlar, o‘rtacha reyting, sharhlar;
- «{countries.size} mamlakat. Bitta shoshilmas yo‘l.» kartochkasi ham dinamik;
- yangi yo‘nalish qo‘shilsa, raqamlar o‘zi yangilanadi — qo‘lda tahrirlash yo‘q.

### 3.2. Filtrlar chuqurligi — ✅

`/tours` sahifasida (mobil va desktop) endi:

- **safar tipi**: Plyaj / Madaniy / Tog‘ / Shahar (ko‘p tanlov);
- **davomiylik**: 1–5 kun, 6–7 kun, 8+ kun;
- **narx chegarasi**: slider (joriy valyutada ko‘rsatiladi);
- avvalgi: hudud, tartib, qidiruv;
- faol filtrlar soni «Tozalash (n)» tugmasida.

Kod: `src/components/TourFilters.jsx`, `src/pages/Tours.jsx`, tur tipi —
`src/data/travel.js` (`type: [...]`).

### 3.3. Narxlar so‘mda — ✅

- `src/lib/currency.js` — USD ↔ UZS almashtirgich, tanlov `localStorage` da qoladi.
- Kurs bitta joyda: `UZS_PER_USD` (hozir `12 650`).
- Narxlar yagona `useMoney()` orqali formatlanadi: kartochkalar, bron paneli,
  tur sahifasi, wishlist. Admin panel dollarida qoladi (hisobot uchun qulay).
- Toggle joylari: desktop header, `/tours`, tur sahifasi, bog‘lanish sahifasi.

### 3.4. Tur ichki sahifasi — ✅ (qismiy)

Qo‘shildi (`src/pages/Destination.jsx`):

- **«Narxga nima kiradi / nima kirmaydi»** — ikki ustunli ro‘yxat;
- **bekor qilish shartlari** jadvali (30 kun / 29–15 / 14–7 / 7 dan kam);
- **FAQ akkordeoni** (to‘lov, depozit, guruh hajmi, bolalar, viza, sug‘urta);
- **tezkor aloqa**: Telegram (botga tayyor matn bilan), telefon va pochta;
- **valyuta tanlovi** bron paneli yonida;
- yopishib turuvchi (sticky) bron paneli avvaldan bor edi — saqlandi.

Ma’lumot manbasi: `src/data/trip.js` (kiradi/kirmaydi, bekor qilish, FAQ) — bir joydan
barcha tur sahifalari va `/yordam` sahifasi o‘qiydi.

⏳ **Qoldi:** kunma-kun marshrut (itinerary). Buning uchun `travel.js` dagi har bir
yo‘nalishga `itinerary: [{ day, title, text }]` qo‘shish va sahifada timeline
ko‘rinishida chiqarish kerak (1–2 kunlik ish).

### 3.5. Ishonch omillari — 🟡 (UI tayyor)

Tayyor:

- `/about` va `/boglanish` da **yuridik blok** (nom, STIR, litsenziya, manzil) —
  qiymatlar bo‘lsa chiqadi;
- footer’da yuridik qator;
- mahalliy gidlar profili (ism, tajriba, shahar) — `destinations[].guide`;
- «haqiqiy sharh» raqami katalogdan.

**Siz to‘ldirishingiz kerak** — `src/data/company.js`:

```js
legalName: "",   // "WANDORA TRAVEL" MChJ
stir: "",        // 30xxxxxxx
licence: "",     // tur operatori litsenziyasi raqami
address: "",     // ofis manzili
mapUrl: "",      // Yandex/Google xarita havolasi
phone: "",       // +998 __ ___ __ __
instagram: "", youtube: "", facebook: "",
```

To‘ldirilgan maydon saytda **o‘zi** paydo bo‘ladi; bo‘shlari ko‘rsatilmaydi (bo‘sh
havola chiqmaydi). Telefon qo‘shilsa, «Qo‘ng‘iroq qilish» tugmasi va `tel:` havolasi
ham avtomatik chiqadi.

⏳ **Qoldi:** video-sharhlar va safardan olingan jonli suratlar galereyasi
(`/travelers` sahifasini kengaytirish).

### 3.6. Tezkor aloqa kanallari — ✅

`src/components/QuickContact.jsx`:

- **Telegram** — doim bor, botga kontekst bilan tayyor matn yuboradi
  (`?text=...`): «Saytda “Bali” bo‘yicha savolim bor»;
- **Telefon** va **pochta** — `company.js` da to‘ldirilganda;
- joylashuvi: tur sahifasida bron paneli yonida va sahifa oxirida, `/about`,
  `/yordam`, `/maxfiylik`, `/boglanish` sahifalarida.

⏳ WhatsApp: raqam qo‘shilsa, `wa.me` havolasi bilan uchinchi tugma qo‘shiladi.

---

## 4. Keyingi bosqich (reja)

### 4.1. Til tanlash: UZ / RU / EN — ⏳

Hozir sayt faqat o‘zbek tilida (`<html lang="uz">`). Tarjimani yarim qilib qo‘yish
saytdan ko‘ra yomonroq taassurot qoldiradi, shuning uchun to‘liq sxema bilan qilinadi:

1. **Matnlar ajratiladi:** `src/i18n/{uz,ru,en}.json` — navigatsiya, tugmalar,
   sarlavhalar, shartlar, FAQ, xato xabarlari.
2. **Kontekst:** `LangProvider` + `useT()` (`t("nav.tours")`), tanlov `localStorage`
   va URL’da (`/ru/tours`) — SEO uchun `hreflang` teglari.
3. **Kontent:** `travel.js` dagi tavsiflar `{ uz, ru, en }` ko‘rinishiga o‘tadi yoki
   alohida `content/{lang}.js` fayllarga chiqadi.
4. **Sana/valyuta:** `Intl` locale tilga bog‘lanadi (`uz-UZ`, `ru-RU`, `en-GB`).
5. **Tarjima:** rus va ingliz matnlari tayyorlanishi kerak (kontent ishi, ~2–3 kun).

Taxminiy hajm: 3–4 ish kuni (kod) + tarjima.

### 4.2. Onlayn to‘lov — ⏳

Hozir: ariza → menejer tasdiqlaydi → shartnoma → to‘lov (karta/o‘tkazma/depozit 20%).
Bu `/yordam` sahifasida ochiq yozilgan, yashirin to‘lov yo‘q.

Reja (O‘zbekiston bozori uchun tartib):

1. **Payme** (Merchant API) — `POST /api/payments/payme` (JSON-RPC: `CreateTransaction`,
   `PerformTransaction`, `CancelTransaction`, `CheckTransaction`), `orders` jadvali:
   `id, application_id, amount, state, provider_tx, created_at`.
2. **Click** (Prepare/Complete) — `POST /api/payments/click` (md5 imzo tekshiruvi).
3. **Uzum Bank / Payme orqali karta** — keyinroq.
4. Umumiy: `POST /api/payments/create` → to‘lov havolasi; callback → buyurtma holati;
   admin panelda «to‘langan / qaytarilgan» ko‘rinishi.
5. Xavfsizlik: imzo tekshiruvi, idempotentlik (`provider_tx` unique), summa
   serverda hisoblanadi (brauzerdan olinmaydi).

Kerak bo‘ladi: merchant kabineti, `PAYME_MERCHANT_ID`, `PAYME_KEY`, `CLICK_SERVICE_ID`,
`CLICK_MERCHANT_ID`, `CLICK_SECRET_KEY`, HTTPS domen.

### 4.3. Admin panel — `admin.wandoratour.uz` — ⏳

Poydevor **allaqachon kodda**: `src/App.jsx` `admin.` hostini aniqlaydi va
`<AdminApp />` ni ko‘rsatadi (`/admin` yo‘li ham ishlaydi).

Mavjud bo‘limlar (`src/admin/`):

| Bo‘lim | Holat |
| --- | --- |
| Boshqaruv (Dashboard) | ✅ statistika, oxirgi arizalar |
| Arizalar | ✅ holatlar, qidiruv, summalar |
| Postlar | ✅ kanal/bot postlari |
| Operatorlar | ✅ reels/kanal boshqaruvi |
| Mijozlar | ✅ ro‘yxat |
| Sozlamalar | ✅ kalitlar, bot holati |

Qo‘shilishi kerak:

1. **Tur takliflari (offers) moderatsiyasi** — guruh topikidan kelgan e’lonlarni
   tahrirlash, tartiblash, saytdan olib tashlash (`/api/offers` allaqachon bor,
   `deleteOffer` ham tayyor).
2. **Yo‘nalish/marshrut CRUD** — hozir `src/data/travel.js` statik; bazaga ko‘chirish
   (`destinations`, `tours` jadvallari) yoki admin panelda JSON tahrirlash.
3. **To‘lovlar** — 4.2 bilan birga.
4. **Rollar** — hozir bitta admin (`TELEGRAM_ADMIN_IDS`); `editor` roli kerak.
5. **Media kutubxonasi** — `media_blobs` dagi rasmlar/videolar, o‘chirish, qayta ishlatish.

Domen rejasi:

```
wandoratour.uz        → asosiy sayt (Vercel project: wandora-tour)
admin.wandoratour.uz  → shu project, admin host (kod tayyor)
```

Vercel’da ikkala domenni bitta loyihaga qo‘shish kifoya; `_redirects` SPA fallback
allaqachon bor.

### 4.4. Kichikroq yaxshilanishlar (backlog)

- Kunma-kun marshrut (itinerary) — 3.4 ga qarang.
- Rasm optimizatsiyasi: `srcset` + WebP/AVIF (`sharp` bilan build bosqichi).
  Hozirgi JPG’lar 20–300 kB; WebP sinovi ~10–15% tejash berdi — `srcset` bilan
  birga qilinsa foyda katta bo‘ladi.
- Sharh va reytinglar bazaga (hozir statik) + moderatsiya.
- Newsletter (footer’dagi «Yakshanba otkritkasi») — hozir UI, backend yo‘q.
- Analitika: Plausible/Umami + konversiya hodisalari (ariza, bron, to‘lov).
- `og:image` generatsiyasi (ijtimoiy tarmoqda chiroyli karta).

---

## 5. Nima allaqachon ishlaydi (eslatma)

- **Telegram pipeline**: kanalga yoki botga tashlangan rasm/video → bazaga (Neon,
  `media_blobs`) → saytda post/reel → kanalga nusxa. Jurnal: `/api/bot`.
- **Tur takliflari**: jamoa guruhidagi maxsus topik → `/tours` sahifasidagi
  «Yangi takliflar» bloki + `@wandoratour` kanaliga `copyMessage`.
  Narx, davomiylik, sana matndan ajratiladi.
- **Ariza oqimi**: `BookingSheet` (2 bosqich), `applications` jadvali, admin panelda
  ko‘rinadi.
- **Sayt**: 8 yo‘nalish, 10 marshrut, 3 tilda emas — hozircha o‘zbek tilida.

---

## 6. Tekshirish ro‘yxati (deploydan keyin)

- [ ] Brauzer yorlig‘ida yangi ikonka (keshni tozalash: `?v=4`).
- [ ] `/` — «Yangiliklar» bloki post yo‘qda ko‘rinmaydi; statistika 8 / 10 / sharhlar.
- [ ] `/tours` — tur tipi, davomiylik, narx filtrlari; USD↔UZS almashtirish.
- [ ] `/destinations/bali` — galereyada takroriy surat yo‘q; «nima kiradi», bekor
      qilish, FAQ, Telegram tugmasi.
- [ ] Footer: `Maxfiylik`, `Shartlar`, `Yordam`, `Bog‘lanish`, `Biz haqimizda` —
      hammasi haqiqiy sahifa; ijtimoiy ikonkalar faqat mavjudlari.
- [ ] Mobil: pastdagi tab bar + sahifa oxiridagi footer bir-biriga xalal bermaydi.
- [ ] `/news` va `/wishlist` bo‘sh holati markazda.
- [ ] `/sitemap.xml` va `/robots.txt` ochiladi.

---

## 7. Lidlar: botdan to‘g‘ridan-to‘g‘ri admin panelga

Maqsad: mavjud lid-botlar (reklama formalari, Telegram lid botlari) kontaktni
qo‘lda ko‘chirmasdan, to‘g‘ridan-to‘g‘ri admin paneldagi **“Lidlar”** bo‘limiga
yozadi. Zanjir: **bot → `POST /api/leads` → Postgres `leads` jadvali → admin panel**.

### Uch xil ulash yo‘li

Bot platformasi har xil bo‘lishi mumkin, shuning uchun uchta yo‘l qo‘yildi —
qaysi biri qulay bo‘lsa, o‘sha ishlatiladi.

**A) Telegramdagi guruh/topik (kod yozmasdan, eng oson).** Lid-bot o‘z
xabarlarini yuboradigan guruhga `@wandoratour_bot` ni **admin** qilib qo‘shing
va o‘sha chatda `/lidlar` deb yozing. Shundan keyin o‘sha chatga (yoki aniq
topikka) tushgan har bir kontakt — telefon yoki `@username` bo‘lsa — avtomatik
`leads` jadvaliga yoziladi. Kontaktsiz oddiy suhbat lidga aylanmaydi.
Bekor qilish: `/lidlar off`. Holat: `/api/bot` → `leadsIntake.telegramChat`,
yoki `TELEGRAM_LEADS_CHAT_ID` env orqali majburan belgilash.

**B) Forward (bir bosish).** Lid xabarini botga forward qiling — bot matndan
telefon/username/ism/izohni ajratib oladi va tasdiq yuboradi. Botga faqat
adminlar yoza oladi.

**C) Vebhook (to‘liq avtomatik, bot kodi ochiq bo‘lsa).** Bot `POST /api/leads`
ga yozadi — pastdagi shartnoma.

### Botni ulash (vebhook)

```bash
curl -X POST https://wandora-tour.vercel.app/api/leads \
  -H 'content-type: application/json' \
  -H 'x-lead-token: <LEAD_INTAKE_TOKEN>' \
  -d '{
    "name": "Aziza",
    "phone": "+998 90 123 45 67",
    "username": "aziza_t",
    "source": "instagram-reklama",
    "interest": "Turkiya, Antalya",
    "message": "2 kishi, iyul oxiri",
    "budget": "800$"
  }'
# → {"ok":true,"duplicate":false,"lead":{"id":"lead-...","status":"new"}}
```

Qabul qilinadigan maydonlar (aliaslar bilan):

| Maydon | Aliaslar | Izoh |
| --- | --- | --- |
| `name` | `full_name`, `ism` | ism |
| `phone` | `phone_number`, `tel`, `telefon` | raqamlar ajratib olinadi, kamida 7 ta |
| `username` | `tg_username`, `telegram` | `@` bilan yoki bo‘lmasdan |
| `source` | `utm_source`, `manba` | qaysi bot/kanal |
| `interest` | `tour`, `destination`, `mahsulot` | nima bilan qiziqdi |
| `message` | `note`, `comment`, `izoh` | erkin matn |
| `budget` | — | matn yoki raqam |
| `meta` | — | ixtiyoriy obyekt (UTM, kampaniya, bot nomi) |

Qoidalar:

- `phone` **yoki** `username` bo‘lishi shart, aks holda `400 phone_or_username_required`.
- Bir xil telefon 24 soat ichida qayta kelsa — yangi qator yaratilmaydi, mavjudi
  yangilanadi va javobda `"duplicate": true` qaytadi (bot buni muvaffaqiyat deb qabul qilishi mumkin).
- `LEAD_INTAKE_TOKEN` Vercel’da o‘rnatilgan. Shu sabab **token sarlavhasi majburiy**;
  token noto‘g‘ri bo‘lsa `401 lead_token_required`. Tokenni faqat bot serverida saqlang —
  brauzer kodiga hech qachon qo‘ymang.
- Telegram orqali kelgan lidlarda `source` = `telegram-chat` yoki `telegram`,
  izohda esa qaysi chat/topikdan kelgani `meta.telegram` da saqlanadi.
- Saytning o‘z “Arizani yuborish” formasi ham shu endpointga yozadi (`source: "sayt"`),
  shuning uchun barcha murojaatlar bitta ro‘yxatda turadi.

### Admin panelda

`/admin` → **Lidlar** (Boshqaruvdan keyingi ikkinchi bo‘lim):

- holat chiplari: **Yangi / Aloqada / Yopildi / Rad etildi** + har birining soni;
- qidiruv (ism, telefon, username, izoh) va davr/kanal bo‘yicha filtr;
- bir bosishda holatni o‘zgartirish (optimistik, xato bo‘lsa qaytadi);
- **CSV eksport** (Excel uchun BOM bilan) — hisobot uchun;
- bosh sahifada “Yangi lidlar” kartasi (jami soni bilan);
- bo‘sh holatda endpoint va misol `curl` ko‘rsatiladi.

**Kirish serverda tekshiriladi.** Panel `POST /api/admin/login` ga login/parol
yuboradi; server 30 kunlik imzolangan token qaytaradi (`Authorization: Bearer`).
Parol env’da: `ADMIN_LOGIN` / `ADMIN_PASSWORD` (sukut: `demo` / `demo`), imzo
siri `ADMIN_SECRET`. Brauzerda parol saqlanmaydi; token eskirsa panel o‘zi
kirish ekraniga qaytadi. Skriptlar uchun eski `x-studio-key` ham ishlaydi.

Login/parolni **panel ichidan** almashtirish mumkin: Sozlamalar → «Admin hisobi»
(joriy parol talab qilinadi). Yangi parol bazada `scrypt` xeshi bilan saqlanadi
(`bot_settings`), shuning uchun kodda ham, brauzerda ham ochiq parol qolmaydi.

**Saytda demo kontent yo‘q.** Ishtirok etgan izohlar, «sayohatchilar» lentasi va
postlar ro‘yxati bo‘sh — hammasi faqat haqiqiy harakatlardan to‘ladi. Reyting va
«sharh» sonlari (avval o‘ylab topilgan 4.9 / 213) olib tashlandi; o‘rnida
obyektiv ma’lumot — davomiylik, narx, davlat. Bo‘sh bo‘lsa bo‘lim ko‘rinmaydi.

**Panel tarkibi** (faqat real ma’lumot): Boshqaruv, Lidlar, Postlar,
Operatorlar, Sozlamalar. Demo “Arizalar” va “Mijozlar” bo‘limlari olib
tashlandi — bronlar Lidlar ichida sana/kishi/byudjet ko‘rinishida turadi.

**Sozlamalar** bo‘limi alohida parol bilan qulflangan (`/admin` → Sozlamalar):
parol kod ichida ochiq turmaydi, faqat SHA-256 xeshi saqlanadi va ochilish
holati sessiya davomida eslab qolinadi. «Qulflash» tugmasi bilan qayta yopiladi.
Panelda endi texnik nomlar (env o‘zgaruvchilari, endpointlar, kod namunalari)
ko‘rsatilmaydi — faqat sodda holat yorliqlari.

Yozish amallari `STUDIO_KEY` bilan himoyalangan: panel bir marta so‘raydi va
`localStorage`da saqlaydi. O‘qish ham kalitsiz ishlamaydi (`401 studio_key_required`),
ya’ni lidlar bazasi ochiq API emas.

### Hali qilinmagan (keyingi qadam)

- Lid biriktirilgan operator (`owner`) va eslatma muddati hozircha qo‘lda.
- Guruhga lid-bot o‘zi to‘g‘ridan-to‘g‘ri yozsa (bizning botni admin qilib
  qo‘yish imkoni bo‘lmasa), o‘sha botning vebhookini `POST /api/leads` ga
  qaratish kerak — bot platformasi ma’lum bo‘lganda 5 daqiqalik ish.

## 8. Fayl xaritasi (yangi/qayta yozilgan)

```
server/leads.mjs             lidlar CRUD, 24 soatlik dedupe, holatlar
src/admin/LeadsSection.jsx   "Lidlar" admin bo‘limi (chip, qidiruv, CSV)
db/schema.sql                leads jadvali + indekslar
src/data/company.js          kompaniya, yuridik va aloqa ma’lumotlari (TO‘LDIRISH)
src/data/trip.js             kiradi/kirmaydi, bekor qilish, FAQ
src/lib/currency.js          USD↔UZS, useMoney()
src/components/PageShell.jsx ichki sahifalar karkasi (Section, Prose, FaqList)
src/components/QuickContact.jsx Telegram/telefon/pochta tugmalari
src/components/CurrencyToggle.jsx
src/components/TourFilters.jsx  tip / davomiylik / narx filtrlari
src/components/MobileFooter.jsx mobil footer
src/pages/{About,Help,Privacy,Terms,Contact}.jsx
public/robots.txt, public/sitemap.xml
public/favicon.svg + icons/*  (qayta render)
```

Tuzatilgan fayllar: `server/api.mjs` (`/api/leads*`), `src/lib/reelsApi.js`,
`src/admin/{AdminApp,Dashboard}.jsx`, `src/components/{BottomTabBar,BookingSheet}.jsx`,
`src/App.jsx`, `src/pages/{Home,Tours,Destination,News,Wishlist}.jsx`,
`src/components/{DesktopHeader,DesktopFooter,SmartImage,DestinationCard,TourCard,BookingSheet}.jsx`,
`src/data/travel.js`, `index.html`, `public/manifest.webmanifest`.
