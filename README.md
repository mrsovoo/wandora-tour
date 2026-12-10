# Wandora — travel, the slow way

![Wandora Tour](public/brand/wandora-logo.png)

A single codebase that behaves like two products:

- **On a phone** it is an app — greeting, search, region chips, a swipeable
  destination carousel, a floating tab bar, and an app-style destination sheet.
- **On a desktop** it is a website — sticky navigation, a cinematic hero with a
  booking search, an editorial destination grid, tour cards, a sticky booking
  panel and a full footer.

Both views share the same data, wishlist and booking flow, and the whole
interface is written in Uzbek (latin script).

| Phone | Destination | Desktop |
| --- | --- | --- |
| ![Mobile home](docs/preview-mobile.jpg) | ![Mobile destination](docs/preview-detail.jpg) | ![Desktop home](docs/preview-desktop.jpg) |

![Content studio](docs/preview-studio.jpg)

## Brand

The Wandora Tour logo lives in `public/brand/` and is used as-is (1:1):

| File | Use |
| --- | --- |
| `wandora-logo.png` | charcoal wordmark on light surfaces (header, cards) |
| `wandora-logo-light.png` | white wordmark + light-blue “TOUR” on dark surfaces (footer) |
| `wandora-mark.png` | bird mark for avatars, Telegram preview and app icons |

Interface colours follow the logo: brand blue `#0a7fe0` (`brand-600`), deep
`#0466bf` for hovers, tinted surfaces (`brand-50` / `brand-100`), charcoal ink
`#14161a` and a cool background `#f2f6fb`. Amber `#f5b544` is reserved for star
ratings.

## What works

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
  info, local host, upcoming tours, and a booking flow (departure, travellers,
  live total, confirmation).
- **News** – `/news` mirrors the Telegram channel: seeded posts plus anything
  published from the studio, with tags, dates and links back to destinations.
- **Content studio** – `/studio` writes one post and publishes it to the site and
  the channel: live Telegram bubble and site-card previews, image picker,
  destination/tag/channel settings, draft states and a published list.
- **Desktop extras** – sticky booking card, share/copy link, itinerary download,
  newsletter form, PWA manifest so the mobile view can be installed.
- **Responsive** – phones up to `640px` use the swipe carousel; tablets get a
  two/three-column grid and a centred tab bar; from `1024px` the website takes over.

## Bot va Telegram kanal

Postlar saytga darhol tushadi. Kanalga yuborish uchun bot tokeni **serverda**
turadi — brauzerga hech qachon chiqmaydi:

```bash
# 1. @BotFather orqali bot yarating va tokenni oling.
# 2. Botni kanalga administrator qilib, "post messages" huquqini bering.
TELEGRAM_BOT_TOKEN=123456:ABC... TELEGRAM_CHANNEL_ID=@wandoratour \
  node server/publish.mjs          # http://0.0.0.0:8787/api/publish
```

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
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

Node 18+ recommended. There is no backend: destinations, tours and reviews live in
`src/data/travel.js`, and bookings are confirmed client-side.

## Structure

```
src/
  App.jsx              routes, scroll handling, shell
  pages/               Home, Tours, Destination, News, Studio, Wishlist, Profile
  components/          cards, carousel pieces, header/footer, sheets, flags
  store/AppContext.jsx wishlist, posts and channel settings + localStorage
  lib/publish.js       channel text, share link, publish endpoint client
  data/travel.js       destinations, tours, helpers
  data/news.js         seeded channel posts + date formatting
  hooks/usePageTitle.js
server/publish.mjs     Telegram bot service (token stays on the server)
public/
  brand/               Wandora Tour logo (dark, light, mark)
  images/              photography used across the app
  flags/               country flags (SVG)
  icons/               installable app icons
  manifest.webmanifest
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
