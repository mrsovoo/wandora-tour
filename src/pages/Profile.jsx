import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Download,
  FileText,
  Headphones,
  MapPin,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import SmartImage from "../components/SmartImage";
import usePageTitle from "../hooks/usePageTitle";
import { destinations, money } from "../data/travel";
import { useApp } from "../store/AppContext";

const nextTrip = {
  slug: "bali",
  title: "Iconic Bali",
  dates: "12 – 19 June 2026",
  days: 7,
  travellers: 2,
  price: 1318,
  status: "12 days to go",
};

const pastTrips = [
  {
    slug: "kyoto",
    title: "Kyoto Autumn Trails",
    dates: "03 – 09 November 2025",
    image: "/images/kyoto-street.jpg",
  },
  {
    slug: "samarkand",
    title: "Samarkand Silk Road",
    dates: "14 – 18 April 2025",
    image: "/images/samarkand-square.jpg",
  },
];

function Toggle({ checked, onChange, label, description }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3 text-left"
    >
      <span>
        <span className="block text-[12.5px] font-semibold">{label}</span>
        <span className="mt-0.5 block text-[10.5px] text-ink-mute">{description}</span>
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-ink" : "bg-ink/15"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

function downloadItinerary() {
  const destination = destinations[0];
  const text = [
    "WANDORA — ICONIC BALI",
    nextTrip.dates,
    `${nextTrip.travellers} travellers · ${nextTrip.days} days`,
    "",
    "DAY 1 — Arrival, Seminyak",
    "  Airport transfer, slow dinner by the water.",
    "",
    "DAY 2 — Ulun Danu Beratan",
    "  Sunrise at the floating temple, mountain lake walk.",
    "",
    "DAY 3 — Ubud",
    "  Rice terraces, jungle retreat check-in.",
    "",
    "DAY 4 — Nusa Penida",
    "  Boat day, Kelingking cliff, reef swim.",
    "",
    "DAY 5 — Uluwatu",
    "  Temple sunset, seafood dinner.",
    "",
    "DAY 6 — Free day",
    "  Cooking class or spa, your call.",
    "",
    "DAY 7 — Departure",
    "",
    `Local host: ${destination.guide.name}`,
    "Questions: hello@wandora.travel",
  ].join("\n");

  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "wandora-bali-itinerary.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="text-[19px] font-extrabold tracking-[-0.03em]">{value}</p>
      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-ink-mute">
        {label}
      </p>
    </div>
  );
}

function MobileProfile({ saved }) {
  usePageTitle("Your account");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [slowMode, setSlowMode] = useState(true);
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div className="lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-5 pt-[max(26px,env(safe-area-inset-top))]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
              — Account
            </p>
            <h1 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em]">
              Profile
            </h1>
          </div>
          <Link
            to="/wishlist"
            className="rounded-full bg-white px-3.5 py-2 text-[11px] font-semibold ring-line"
          >
            {saved} saved
          </Link>
        </div>

        <div className="mt-7 flex flex-col items-center rounded-[28px] bg-white p-6 ring-line">
          <div className="relative">
            <SmartImage
              src="/images/avatar.jpg"
              alt="Andrew Miller"
              className="h-[84px] w-[84px] rounded-full"
            />
            <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-ink text-white">
              <Star size={12} className="fill-accent text-accent" />
            </span>
          </div>
          <h2 className="mt-4 text-[18px] font-bold tracking-[-0.03em]">Andrew Miller</h2>
          <p className="mt-0.5 text-[11.5px] text-ink-mute">andrew@wandora.travel</p>
          <span className="mt-3 rounded-full bg-shell px-3 py-1.5 text-[10px] font-semibold text-ink-soft">
            Slow traveller since 2023
          </span>

          <div className="mt-5 grid w-full grid-cols-3 divide-x divide-ink/10 border-t border-ink/[0.07] pt-5">
            <Stat value="3" label="Trips" />
            <Stat value="6" label="Countries" />
            <Stat value={saved} label="Saved" />
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between">
          <h2 className="text-[16px] font-bold tracking-[-0.03em]">Your next trip</h2>
          <Link
            to={`/destinations/${nextTrip.slug}`}
            className="text-[11.5px] font-semibold underline decoration-ink/25 underline-offset-4"
          >
            View
          </Link>
        </div>

        <Link
          to={`/destinations/${nextTrip.slug}`}
          className="mt-3 flex overflow-hidden rounded-[24px] bg-white p-2.5 ring-line"
        >
          <SmartImage
            src="/images/bali-hero.jpg"
            alt={nextTrip.title}
            position="50% 60%"
            className="h-[104px] w-[92px] shrink-0 rounded-[18px]"
          />
          <div className="flex min-w-0 flex-1 flex-col px-3 py-1.5">
            <span className="w-fit rounded-full bg-accent/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em]">
              {nextTrip.status}
            </span>
            <h3 className="mt-1.5 truncate text-[14.5px] font-bold tracking-[-0.02em]">
              {nextTrip.title}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-ink-mute">
              <CalendarDays size={11} /> {nextTrip.dates}
            </p>
            <p className="mt-1 flex items-center gap-3 text-[10.5px] text-ink-mute">
              <span className="flex items-center gap-1">
                <Users size={11} /> {nextTrip.travellers}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={11} /> Bali
              </span>
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => {
            downloadItinerary();
            setDownloaded(true);
          }}
          className="mt-3 flex h-[52px] w-full items-center justify-between rounded-full bg-ink pl-5 pr-1.5 text-white"
        >
          <span className="text-[12.5px] font-semibold">
            {downloaded ? "Itinerary saved to your device" : "Download itinerary"}
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
            <Download size={15} />
          </span>
        </button>

        <div className="mt-7 rounded-[24px] bg-white px-5 py-2 ring-line">
          <Toggle
            checked={emailUpdates}
            onChange={setEmailUpdates}
            label="Trip updates by email"
            description="Gate changes, packing notes, and a nudge before departure."
          />
          <div className="h-px bg-ink/[0.06]" />
          <Toggle
            checked={slowMode}
            onChange={setSlowMode}
            label="Slow travel mode"
            description="Fewer notifications, later starts, more free time."
          />
        </div>

        <div className="mt-5 overflow-hidden rounded-[24px] bg-white ring-line">
          <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
              <CreditCard size={16} className="text-ink-soft" />
            </span>
            <div>
              <p className="text-[12px] font-semibold">Payment methods</p>
              <p className="text-[10.5px] text-ink-mute">Visa ···· 4242</p>
            </div>
            <ShieldCheck size={15} className="ml-auto text-ink-mute" />
          </div>
          <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
              <FileText size={16} className="text-ink-soft" />
            </span>
            <div>
              <p className="text-[12px] font-semibold">Travel documents</p>
              <p className="text-[10.5px] text-ink-mute">Passport on file · expires 2031</p>
            </div>
            <ArrowUpRight size={15} className="ml-auto text-ink-mute" />
          </div>
          <a
            href="mailto:hello@wandora.travel"
            className="flex items-center gap-3 px-5 py-4"
          >
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
              <Headphones size={16} className="text-ink-soft" />
            </span>
            <div>
              <p className="text-[12px] font-semibold">Help and support</p>
              <p className="text-[10.5px] text-ink-mute">hello@wandora.travel</p>
            </div>
            <ArrowUpRight size={15} className="ml-auto text-ink-mute" />
          </a>
        </div>

        <p className="mt-7 text-center text-[10px] text-ink-mute">
          Wandora · version 1.0.0 · made for slow travellers
        </p>
      </div>
    </div>
  );
}

function DesktopProfile({ saved }) {
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [slowMode, setSlowMode] = useState(true);
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pt-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
          — Your account
        </p>
        <h1 className="mt-3 text-[48px] font-bold leading-none tracking-[-0.05em]">
          Good to see you, Andrew.
        </h1>
        <p className="mt-3 text-[13.5px] text-ink-mute">
          Three trips down, a very good one coming up.
        </p>

        <div className="mt-9 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-[28px] border border-black/[0.05] bg-white">
              <div className="grid sm:grid-cols-[240px_1fr]">
                <SmartImage
                  src="/images/bali-hero.jpg"
                  alt="Bali"
                  position="50% 60%"
                  className="h-[220px] w-full sm:h-full"
                />
                <div className="p-6">
                  <span className="rounded-full bg-accent/30 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em]">
                    {nextTrip.status}
                  </span>
                  <h2 className="mt-3 text-[24px] font-bold tracking-[-0.035em]">
                    {nextTrip.title}
                  </h2>
                  <p className="mt-1.5 text-[12px] text-ink-mute">
                    {nextTrip.dates} · {nextTrip.days} days · {nextTrip.travellers}{" "}
                    travellers
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-soft">
                    <Users size={13} /> Hosted by Made Wirawan
                    <span className="ml-2 h-1 w-1 rounded-full bg-ink-mute" />
                    <span>{money(nextTrip.price)} paid</span>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <Link
                      to={`/destinations/${nextTrip.slug}`}
                      className="flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
                    >
                      View trip <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        downloadItinerary();
                        setDownloaded(true);
                      }}
                      className="flex h-11 items-center gap-2 rounded-full border border-black/10 px-4 text-[12px] font-semibold transition hover:border-ink/30"
                    >
                      <Download size={14} />
                      {downloaded ? "Saved" : "Itinerary"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-black/[0.05] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold tracking-[-0.03em]">
                  Past trips
                </h2>
                <span className="text-[11px] text-ink-mute">2 journeys</span>
              </div>
              <div className="mt-4 divide-y divide-ink/[0.06]">
                {pastTrips.map((trip) => (
                  <Link
                    key={trip.slug}
                    to={`/destinations/${trip.slug}`}
                    className="group flex items-center gap-3 py-3"
                  >
                    <SmartImage
                      src={trip.image}
                      alt={trip.title}
                      className="h-14 w-14 shrink-0 rounded-[14px]"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold">{trip.title}</p>
                      <p className="mt-0.5 text-[10.5px] text-ink-mute">{trip.dates}</p>
                    </div>
                    <span className="ml-auto rounded-full bg-shell px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
                      Completed
                    </span>
                    <ArrowUpRight
                      size={15}
                      className="ml-3 text-ink-mute transition group-hover:text-ink"
                    />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-black/[0.05] bg-white p-6">
              <h2 className="text-[16px] font-bold tracking-[-0.03em]">Preferences</h2>
              <div className="mt-3 grid gap-x-8 sm:grid-cols-2">
                <Toggle
                  checked={emailUpdates}
                  onChange={setEmailUpdates}
                  label="Trip updates by email"
                  description="Gate changes, packing notes and departure nudges."
                />
                <Toggle
                  checked={slowMode}
                  onChange={setSlowMode}
                  label="Slow travel mode"
                  description="Later starts, more free time, fewer notifications."
                />
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-[28px] border border-black/[0.05] bg-white p-6 text-center">
              <div className="relative mx-auto w-fit">
                <SmartImage
                  src="/images/avatar.jpg"
                  alt="Andrew Miller"
                  className="h-[88px] w-[88px] rounded-full"
                />
                <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-ink text-white">
                  <Star size={12} className="fill-accent text-accent" />
                </span>
              </div>
              <h2 className="mt-4 text-[19px] font-bold tracking-[-0.03em]">
                Andrew Miller
              </h2>
              <p className="mt-1 text-[11.5px] text-ink-mute">andrew@wandora.travel</p>
              <p className="mt-3 inline-block rounded-full bg-shell px-3 py-1.5 text-[10px] font-semibold text-ink-soft">
                Slow traveller since 2023
              </p>
              <div className="mt-5 grid grid-cols-3 divide-x divide-ink/10 border-t border-ink/[0.07] pt-5">
                <Stat value="3" label="Trips" />
                <Stat value="6" label="Countries" />
                <Stat value={saved} label="Saved" />
              </div>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-black/[0.05] bg-white">
              <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
                  <CreditCard size={16} className="text-ink-soft" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold">Payment methods</p>
                  <p className="text-[10.5px] text-ink-mute">Visa ···· 4242</p>
                </div>
                <ShieldCheck size={15} className="ml-auto text-ink-mute" />
              </div>
              <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
                  <FileText size={16} className="text-ink-soft" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold">Travel documents</p>
                  <p className="text-[10.5px] text-ink-mute">
                    Passport on file · expires 2031
                  </p>
                </div>
              </div>
              <a href="mailto:hello@wandora.travel" className="flex items-center gap-3 px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
                  <Headphones size={16} className="text-ink-soft" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold">Help and support</p>
                  <p className="text-[10.5px] text-ink-mute">hello@wandora.travel</p>
                </div>
                <ArrowUpRight size={15} className="ml-auto text-ink-mute" />
              </a>
            </div>

            <Link
              to="/wishlist"
              className="flex items-center justify-between rounded-[24px] bg-ink p-5 text-white"
            >
              <div>
                <p className="text-[13px] font-bold">Your wishlist</p>
                <p className="mt-0.5 text-[10.5px] text-white/50">
                  {saved} saved {saved === 1 ? "place" : "places"}
                </p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10">
                <ArrowUpRight size={16} />
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function Profile() {
  const { count } = useApp();
  return (
    <>
      <MobileProfile saved={count} />
      <DesktopProfile saved={count} />
    </>
  );
}
