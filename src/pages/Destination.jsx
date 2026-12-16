import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Globe2,
  MapPin,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  Star,
  Sun,
  Wallet,
  Clock3,
  Sparkles,
} from "lucide-react";
import Flag from "../components/Flag";
import usePageTitle from "../hooks/usePageTitle";
import SmartImage from "../components/SmartImage";
import HeartButton from "../components/HeartButton";
import TourCard from "../components/TourCard";
import BookingSheet from "../components/BookingSheet";
import ReviewsSection from "../components/ReviewsSection";
import QuickContact from "../components/QuickContact";
import CurrencyToggle from "../components/CurrencyToggle";
import { useMoney } from "../lib/currency";
import { cancellationPolicy, excludedFor, faq, includedFor } from "../data/trip";
import { getDestination, tours, toursFor } from "../data/travel";

function StarLine({ rating, reviews, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[11.5px] ${className}`}>
      <Star size={12} className="fill-ink text-ink" />
      <span className="font-bold">{rating.toFixed(1)}</span>
      <span className="text-ink-mute">{reviews} sharh</span>
    </span>
  );
}

function BookingPanel({ destination, onBook }) {
  const money = useMoney();
  const [guests, setGuests] = useState(2);
  const [departure, setDeparture] = useState("12-iyun 2026");

  return (
    <div className="rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-mute">
            1 kishi uchun
          </p>
          <p className="mt-1 text-[30px] font-extrabold leading-none tracking-[-0.04em]">
            {money(destination.price)}
          </p>
        </div>
        <span className="flex flex-col items-end gap-1">
          <span className="inline-flex items-center gap-1 rounded-full border border-ink/10 px-2.5 py-1 text-[11px] font-bold">
            <Star size={10} className="fill-ink text-ink" />
            {destination.rating.toFixed(1)}
          </span>
          <span className="text-[10px] text-ink-mute">{destination.reviews} sharh</span>
        </span>
      </div>

      <div className="mt-5 space-y-2">
        <label className="flex h-[54px] items-center gap-3 rounded-[16px] border border-ink/10 px-4 transition focus-within:border-ink/30">
          <CalendarDays size={16} className="text-ink-mute" />
          <span className="flex flex-1 flex-col">
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Jo‘nash sanasi
            </span>
            <select
              value={departure}
              onChange={(event) => setDeparture(event.target.value)}
              className="w-full appearance-none bg-transparent text-[12.5px] font-semibold outline-none"
            >
              {["12-iyun 2026", "26-iyun 2026", "10-iyul 2026"].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </span>
        </label>

        <div className="flex h-[54px] items-center gap-3 rounded-[16px] border border-ink/10 px-4">
          <span className="flex flex-1 flex-col">
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Sayohatchilar
            </span>
            <span className="text-[12.5px] font-semibold">{guests} kishi</span>
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Sayohatchini kamaytirish"
              onClick={() => setGuests((value) => Math.max(1, value - 1))}
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 transition hover:bg-shell disabled:opacity-30"
              disabled={guests <= 1}
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              aria-label="Sayohatchi qo‘shish"
              onClick={() => setGuests((value) => Math.min(8, value + 1))}
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 transition hover:bg-shell disabled:opacity-30"
              disabled={guests >= 8}
            >
              <Plus size={13} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-[12px]">
        <span className="text-ink-mute">
          {money(destination.price)} × {guests}
        </span>
        <span className="font-bold">{money(destination.price * guests)}</span>
      </div>

      <button
        type="button"
        onClick={onBook}
        className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[13px] font-semibold text-white transition hover:bg-ink-soft"
      >
        Ariza qoldirish <ArrowUpRight size={15} />
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[10.5px] text-ink-mute">
        <ShieldCheck size={13} /> To‘lov faqat admin tasdiqlagach olinadi
      </p>

      <div className="mt-4 flex items-center gap-2.5 rounded-[16px] bg-shell p-3">
        <SmartImage
          src={destination.guide.image}
          alt={destination.guide.name}
          className="h-9 w-9 shrink-0 rounded-full"
        />
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold">{destination.guide.name}</p>
          <p className="truncate text-[10px] text-ink-mute">Mahalliy gidingiz</p>
        </div>
        <Link
          to="/profile"
          className="ml-auto shrink-0 text-[10.5px] font-semibold underline decoration-ink/25 underline-offset-2"
        >
          Savol berish
        </Link>
      </div>
    </div>
  );
}

function InfoTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[20px] border border-black/[0.06] bg-white p-4">
      <Icon size={16} className="text-ink-mute" strokeWidth={1.8} />
      <p className="mt-3 text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-mute">
        {label}
      </p>
      <p className="mt-1 text-[12.5px] font-semibold leading-snug">{value}</p>
    </div>
  );
}

function Highlights({ destination, twoColumns = true }) {
  return (
    <div className={`grid gap-x-6 gap-y-3 ${twoColumns ? "sm:grid-cols-2" : ""}`}>
      {destination.highlights.map((highlight) => (
        <div key={highlight} className="flex items-start gap-2.5">
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-white">
            <Check size={11} strokeWidth={3} />
          </span>
          <span className="text-[12.5px] leading-snug text-ink-soft">{highlight}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile                                                              */
/* ------------------------------------------------------------------ */

/**
 * Safar shartlari: nima kiradi, nima kirmaydi, bekor qilish qoidalari.
 * Ma’lumot `src/data/trip.js` da — sayt va «Yordam» sahifasi uchun umumiy.
 */
function TripTerms({ destination, className = "" }) {
  const included = includedFor(destination.slug);
  const excluded = excludedFor();

  return (
    <div className={`${className}`}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[24px] border border-black/[0.06] bg-white p-5">
          <h3 className="text-[14px] font-bold tracking-[-0.02em]">Narxga nima kiradi</h3>
          <ul className="mt-3 space-y-2">
            {included.map((item) => (
              <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-ink-soft">
                <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" strokeWidth={2.6} />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[24px] border border-black/[0.06] bg-white p-5">
          <h3 className="text-[14px] font-bold tracking-[-0.02em]">Narxga nima kirmaydi</h3>
          <ul className="mt-3 space-y-2">
            {excluded.map((item) => (
              <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-ink-mute">
                <Minus size={13} className="mt-0.5 shrink-0 text-ink-mute" strokeWidth={2.6} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 rounded-[24px] bg-shell p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[14px] font-bold tracking-[-0.02em]">Bekor qilish shartlari</h3>
          <Link
            to="/yordam"
            className="text-[11px] font-semibold underline decoration-ink/25 underline-offset-4"
          >
            To‘liq shartlar
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {cancellationPolicy.map((row) => (
            <div key={row.when} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[11.5px]">
              <span className="font-semibold">{row.when}</span>
              <span className="text-ink-mute">{row.what}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-[24px] border border-black/[0.06] bg-white p-5">
        <h3 className="text-[14px] font-bold tracking-[-0.02em]">Ko‘p so‘raladigan savollar</h3>
        <div className="mt-3 divide-y divide-black/[0.06]">
          {faq.slice(0, 4).map((item) => (
            <details key={item.q} className="group py-2.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12px] font-semibold">
                {item.q}
                <Plus size={13} className="shrink-0 text-ink-mute transition group-open:rotate-45" />
              </summary>
              <p className="mt-2 text-[11.5px] leading-relaxed text-ink-mute">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

function MobileDestination({ destination, related, onBook, onTour }) {
  usePageTitle(`${destination.city}, ${destination.country}`);
  const money = useMoney();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="min-h-screen bg-white lg:hidden">
      <div className="mx-auto w-full max-w-[480px]">
        <div className="relative h-[332px] w-full">
          <SmartImage
            src={destination.cover}
            alt={`${destination.city}, ${destination.country}`}
            position={destination.position}
            priority
            className="absolute inset-0"
          />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/40 to-transparent" />
          <div className="absolute inset-x-4 top-4 flex items-center justify-between">
            <button
              type="button"
              aria-label="Orqaga qaytish"
              onClick={() =>
                window.history.length > 1 ? navigate(-1) : navigate("/")
              }
              className="grid h-11 w-11 place-items-center rounded-full bg-white/85 text-ink backdrop-blur-md transition active:scale-95"
            >
              <ChevronLeft size={20} strokeWidth={2.2} />
            </button>
            <HeartButton
              id={`dest:${destination.slug}`}
              tone="light"
              className="h-11 w-11 bg-white/90 backdrop-blur-md"
            />
          </div>
        </div>

        <div className="relative -mt-7 rounded-t-[32px] bg-white px-5 pb-12 pt-6">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-[28px] font-bold leading-none tracking-[-0.04em]">
              {destination.city}
            </h1>
            <span className="mt-0.5 inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-ink/10 px-3 text-[12px] font-bold">
              <Star size={12} className="fill-ink text-ink" />
              {destination.rating.toFixed(1)}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Flag code={destination.flagCode} className="h-[13px] w-[18px]" />
            <span className="text-[13px] font-semibold">{destination.country}</span>
            <span className="ml-auto text-[11.5px] font-semibold text-ink-soft underline decoration-ink/25 underline-offset-4">
              {destination.reviews} sharh
            </span>
          </div>

          <p
            className={`mt-4 text-[13px] leading-[1.65] text-ink-soft ${
              expanded ? "" : "clamp-2"
            }`}
          >
            {destination.summary}
          </p>

          {expanded && (
            <div className="mt-3 space-y-3">
              {destination.description.map((paragraph) => (
                <p key={paragraph} className="text-[13px] leading-[1.65] text-ink-soft">
                  {paragraph}
                </p>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="mt-2 text-[12px] font-semibold underline decoration-ink/30 underline-offset-4"
          >
            {expanded ? "Yopish" : "Batafsil"}
          </button>

          <div className="mt-7 flex items-end justify-between">
            <h2 className="text-[20px] font-bold tracking-[-0.035em]">Kelgusi sayohatlar</h2>
            <Link
              to={`/tours?q=${encodeURIComponent(destination.city)}`}
              className="text-[12px] font-semibold underline decoration-ink/30 underline-offset-4"
            >
              Barchasi
            </Link>
          </div>

          <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1">
            {related.map((tour) => (
              <TourCard
                key={tour.id}
                tour={tour}
                variant="rail"
                onSelect={onTour}
              />
            ))}
          </div>

          <div className="mt-8 rounded-[24px] bg-shell p-5">
            <h2 className="text-[16px] font-bold tracking-[-0.03em]">Safarda nimalar bor</h2>
            <div className="mt-4">
              <Highlights destination={destination} twoColumns={false} />
            </div>
          </div>

          <h2 className="mt-7 text-[16px] font-bold tracking-[-0.03em]">Bilish foydali</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <InfoTile icon={Sun} label="Eng yaxshi vaqt" value={destination.bestTime} />
            <InfoTile icon={Globe2} label="Til" value={destination.language} />
            <InfoTile icon={Wallet} label="Valyuta" value={destination.currency} />
            <InfoTile icon={Clock3} label="Vaqt mintaqasi" value={destination.timezone} />
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-[22px] border border-black/[0.06] p-4">
            <SmartImage
              src={destination.guide.image}
              alt={destination.guide.name}
              className="h-12 w-12 shrink-0 rounded-full"
            />
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold">{destination.guide.name}</p>
              <p className="mt-0.5 text-[10.5px] text-ink-mute">{destination.guide.role}</p>
            </div>
            <span className="ml-auto rounded-full bg-brand-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-800">
              Mahalliy
            </span>
          </div>

          <QuickContact className="mt-5" context={destination.city} />

          <TripTerms destination={destination} className="mt-5" />

          <button
            type="button"
            onClick={onBook}
            className="mt-6 flex h-[58px] w-full items-center justify-between rounded-full bg-ink pl-6 pr-2 text-white transition active:scale-[0.99]"
          >
            <span className="flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.1em] text-white/50">
                1 kishi uchun
              </span>
              <span className="text-[16px] font-bold">{money(destination.price)}</span>
            </span>
            <span className="flex h-11 items-center rounded-full bg-white px-5 text-[12.5px] font-semibold text-ink">
              Ariza qoldirish
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop                                                             */
/* ------------------------------------------------------------------ */

function DesktopDestination({ destination, related, onBook, onTour }) {
  const [copied, setCopied] = useState(false);
  const money = useMoney();
  const navigate = useNavigate();

  // Yuqoridagi katta rasm (cover) galereyada takrorlanmasin.
  const rawGallery = destination.gallery?.length ? destination.gallery : [destination.cover];
  const gallery = rawGallery.filter(
    (src, index) => src !== destination.cover && rawGallery.indexOf(src) === index
  );
  const photos = gallery.length ? gallery : [rawGallery[0]];
  const side = photos.slice(1, 3);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Wandora — ${destination.city}`,
          text: destination.tagline,
          url: window.location.href,
        });
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user cancelled the share sheet */
    }
  };

  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pt-7">
        <nav className="flex items-center gap-2 text-[11.5px] font-medium text-ink-mute">
          <Link to="/" className="transition hover:text-ink">
            Bosh sahifa
          </Link>
          <span>/</span>
          <Link to="/tours" className="transition hover:text-ink">
            Yo‘nalishlar
          </Link>
          <span>/</span>
          <span className="text-ink">{destination.city}</span>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.07] bg-white px-3 py-1.5 text-[10.5px] font-semibold">
              <Flag code={destination.flagCode} className="h-[11px] w-[15px]" />
              {destination.country}
              <span className="text-ink-mute">· {destination.region}</span>
            </span>
            <h1 className="mt-4 text-[54px] font-bold leading-none tracking-[-0.05em]">
              {destination.city}
            </h1>
            <p className="mt-3 max-w-[520px] text-[14px] text-ink-mute">
              {destination.tagline}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="mr-2 flex flex-col items-end">
              <StarLine rating={destination.rating} reviews={destination.reviews} />
              <p className="mt-1 text-[10.5px] text-ink-mute">
                Yaqinda sayohat qilganlar bahosi
              </p>
            </div>
            <button
              type="button"
              onClick={share}
              className="flex h-11 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 text-[12px] font-semibold transition hover:border-ink/25"
            >
              <Share2 size={15} />
              {copied ? "Nusxalandi" : "Ulashish"}
            </button>
            <div className="flex h-11 items-center gap-2 rounded-full border border-black/[0.08] bg-white pl-4 pr-1.5 text-[12px] font-semibold">
              Saqlash
              <HeartButton
                id={`dest:${destination.slug}`}
                tone="ghost"
                className="h-8 w-8"
                size={15}
              />
            </div>
          </div>
        </div>

        {/* Gallery — takrorlanmaydigan, noyob suratlar */}
        <div
          className={`mt-8 grid gap-3 ${
            photos.length >= 3
              ? "h-[470px] grid-cols-3 grid-rows-2"
              : photos.length === 2
                ? "h-[420px] grid-cols-2"
                : "h-[440px] grid-cols-1"
          }`}
        >
          <SmartImage
            src={photos[0]}
            alt={`${destination.city} — asosiy ko‘rinish`}
            position={destination.position}
            priority
            className={`h-full w-full rounded-[26px] ${
              photos.length >= 3 ? "col-span-2 row-span-2" : ""
            }`}
            imgClassName="transition-transform duration-[1200ms] hover:scale-[1.03]"
          />
          {photos.length === 2 && (
            <SmartImage
              src={photos[1]}
              alt={`${destination.city} ko‘rinishi 2`}
              className="h-full w-full rounded-[26px]"
              imgClassName="transition-transform duration-[1200ms] hover:scale-[1.04]"
            />
          )}
          {photos.length >= 3 && (
            <div className="row-span-2 grid grid-rows-2 gap-3">
              {side.map((src, index) => (
                <SmartImage
                  key={`${src}-${index}`}
                  src={src}
                  alt={`${destination.city} ko‘rinishi ${index + 2}`}
                  className="h-full w-full rounded-[26px]"
                  imgClassName="transition-transform duration-[1200ms] hover:scale-[1.04]"
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div>
            <h2 className="text-[26px] font-bold tracking-[-0.04em]">
              {destination.city} haqida
            </h2>
            <div className="mt-4 space-y-3.5">
              {destination.description.map((paragraph) => (
                <p key={paragraph} className="max-w-[640px] text-[13.5px] leading-[1.75] text-ink-soft">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-9 rounded-[26px] border border-black/[0.06] bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold tracking-[-0.03em]">
                  Nimalarni ko‘rasiz
                </h3>
                <span className="flex items-center gap-1 rounded-full bg-shell px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  <Sparkles size={11} /> {destination.days} kunlik marshrut
                </span>
              </div>
              <div className="mt-5">
                <Highlights destination={destination} />
              </div>
            </div>

            <div className="mt-9">
              <h3 className="text-[16px] font-bold tracking-[-0.03em]">Bilish foydali</h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <InfoTile icon={Sun} label="Eng yaxshi vaqt" value={destination.bestTime} />
                <InfoTile icon={Globe2} label="Til" value={destination.language} />
                <InfoTile icon={Wallet} label="Valyuta" value={destination.currency} />
                <InfoTile icon={Clock3} label="Vaqt mintaqasi" value={destination.timezone} />
              </div>
            </div>

            <div className="mt-9 flex items-center gap-4 rounded-[26px] border border-black/[0.06] bg-white p-5">
              <SmartImage
                src={destination.guide.image}
                alt={destination.guide.name}
                className="h-14 w-14 shrink-0 rounded-full"
              />
              <div>
                <p className="text-[13.5px] font-bold">{destination.guide.name}</p>
                <p className="mt-0.5 text-[11px] text-ink-mute">
                  {destination.guide.role} · {destination.city}
                </p>
              </div>
              <span className="ml-auto rounded-full bg-brand-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-800">
                Mahalliy gid
              </span>
            </div>

            <TripTerms destination={destination} />
          </div>

          <aside className="lg:sticky lg:top-[102px] lg:self-start">
            <BookingPanel destination={destination} onBook={onBook} />
            <div className="mt-3 flex items-center justify-center gap-2 rounded-[18px] bg-sand px-4 py-3 text-[10.5px] text-ink-soft">
              <MapPin size={13} />
              {destination.city} · {destination.days} kunlik safar · ko‘pi bilan 12 kishi
            </div>
            <div className="mt-3 rounded-[18px] border border-black/[0.06] bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold text-ink-soft">Narx valyutasi</p>
                <CurrencyToggle />
              </div>
              <p className="mt-3 text-[10.5px] leading-relaxed text-ink-mute">
                Savolingiz bormi? Forma to‘ldirmasdan ham yozishingiz mumkin — menejer
                ish soatlarida 10 daqiqada javob beradi.
              </p>
              <QuickContact className="mt-3" compact context={destination.city} />
            </div>
          </aside>
        </div>

        <section className="mt-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Kashf etishda davom eting
              </p>
              <h2 className="mt-3 text-[30px] font-bold tracking-[-0.045em]">
                {destination.city} bo‘ylab kelgusi sayohatlar
              </h2>
            </div>
            <Link
              to={`/tours?q=${encodeURIComponent(destination.city)}`}
              className="group flex items-center gap-2 text-[12.5px] font-semibold"
            >
              Barcha safarlar
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {related.map((tour) => (
              <TourCard key={tour.id} tour={tour} onSelect={onTour} />
            ))}
          </div>
        </section>

        <button
          type="button"
          onClick={() => navigate("/tours")}
          className="mt-10 flex items-center gap-2 text-[12px] font-semibold text-ink-soft transition hover:text-ink"
        >
          <ArrowLeft size={14} /> Barcha yo‘nalishlarga qaytish
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function Destination() {
  const { slug } = useParams();
  const destination = getDestination(slug);
  const [bookingTrip, setBookingTrip] = useState(null);
  const [open, setOpen] = useState(false);

  if (!destination) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-[480px] flex-col items-center justify-center px-8 text-center lg:max-w-[640px]">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white ring-line">
          <MapPin size={22} />
        </span>
        <h1 className="mt-5 text-[24px] font-bold tracking-[-0.04em]">
          Bu yo‘nalish hali afsona
        </h1>
        <p className="mt-2 text-[13px] text-ink-mute">
          Biz hali bu joyni xaritaga tushirmadik. Keling, mavjudlarini ko‘rsatamiz.
        </p>
        <Link
          to="/tours"
          className="mt-6 flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[12.5px] font-semibold text-white"
        >
          Yo‘nalishlarni ko‘rish <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  const related = toursFor(destination.slug).length
    ? toursFor(destination.slug)
    : tours.slice(0, 3);

  const suggestions = [...tours]
    .filter((tour) => tour.slug !== destination.slug)
    .sort((a, b) => {
      const aRegion = getDestination(a.slug)?.region === destination.region ? 0 : 1;
      const bRegion = getDestination(b.slug)?.region === destination.region ? 0 : 1;
      return aRegion - bRegion || b.rating - a.rating;
    })
    .slice(0, 3);

  const defaultTrip = {
    title: `${destination.city} safari`,
    slug: destination.slug,
    price: destination.price,
    days: destination.days,
    image: destination.cover,
    city: destination.country,
    rating: destination.rating.toFixed(1),
  };

  const openBooking = (tour) => {
    if (tour) {
      setBookingTrip({
        title: tour.title,
        slug: destination.slug,
        price: tour.price,
        days: tour.days,
        image: tour.image,
        city: destination.country,
        rating: tour.rating.toFixed(1),
      });
    } else {
      setBookingTrip(defaultTrip);
    }
    setOpen(true);
  };

  return (
    <>
      <MobileDestination
        destination={destination}
        related={related}
        onBook={() => openBooking()}
        onTour={openBooking}
      />
      <DesktopDestination
        destination={destination}
        related={related}
        onBook={() => openBooking()}
        onTour={openBooking}
      />

      <div className="mx-auto w-full max-w-[480px] px-5 pb-28 sm:max-w-[640px] md:max-w-[760px] lg:max-w-[1340px] lg:px-8 lg:pb-0">
        <ReviewsSection destination={destination} />

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Keyingi safar
              </p>
              <h2 className="mt-3 max-w-[560px] text-[26px] font-bold leading-tight tracking-[-0.04em] lg:text-[32px]">
                Sizga ham yoqishi mumkin.
              </h2>
            </div>
            <Link
              to="/tours"
              className="group flex shrink-0 items-center gap-2 text-[12px] font-semibold"
            >
              Barchasi
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((tour) => (
              <TourCard key={tour.id} tour={tour} onSelect={openBooking} />
            ))}
          </div>
        </section>
      </div>

      <BookingSheet
        open={open}
        onClose={() => setOpen(false)}
        trip={bookingTrip || defaultTrip}
      />
    </>
  );
}
