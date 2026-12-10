# Wandora — travel, the slow way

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
- **Desktop extras** – sticky booking card, share/copy link, itinerary download,
  newsletter form, PWA manifest so the mobile view can be installed.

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
  pages/               Home, Destination, Tours, Wishlist, Profile
  components/          cards, carousel pieces, header/footer, sheets, flags
  store/AppContext.jsx wishlist state + localStorage
  data/travel.js       destinations, tours, helpers
  hooks/usePageTitle.js
public/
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
