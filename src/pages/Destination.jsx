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
  Sun,
  Wallet,
  Clock3,
  Sparkles,
} from "lucide-react";
import Flag from "../components/Flag";
import usePageTitle from "../hooks/usePageTitle";
import SmartImage from "../components/SmartImage";
import HeartButton from "../components/HeartButton";
import OffersBlock from "../components/OffersBlock";
import ReviewsSection from "../components/ReviewsSection";
import QuickContact from "../components/QuickContact";
import { cancellationPolicy, excludedFor, faq, includedFor } from "../data/trip";
import { getDestination } from "../data/travel";

function BookingPanel({ destination }) {
  return (
    <div className="rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-card">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-mute">
        Takliflar
      </p>
      <p className="mt-2 text-[19px] font-bold leading-tight tracking-[-0.03em]">
        {destination.city} uchun paketlar
      </p>
      <p className="mt-2.5 text-[12px] leading-relaxed text-ink-mute">
        Narx va sanalar saytda qo‘lda yozilmaydi — ular Telegram kanalimizda e’lon
        qilingan haqiqiy takliflardan olinadi.
      </p>

      <Link
        to="/tours"
        className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[13px] font-semibold text-white transition hover:bg-ink-soft"
      >
        Takliflarni ko‘rish <ArrowUpRight size={15} />
      </Link>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[10.5px] text-ink-mute">
        <ShieldCheck size={13} /> To‘lov faqat admin tasdiqlagach olinadi
      </p>

      <div className="mt-4 rounded-[16px] bg-shell p-3">
        <p className="text-[11px] font-semibold">Savolingiz bormi?</p>
        <p className="mt-1 text-[10.5px] leading-relaxed text-ink-mute">
          Sana va byudjetni ayting — mos variantni birga tanlaymiz.
        </p>
        <QuickContact className="mt-2.5" compact context={destination.city} />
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

function MobileDestination({ destination }) {
  usePageTitle(`${destination.city}, ${destination.country}`);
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
            <span className="mt-0.5 inline-flex h-8 shrink-0 items-center rounded-full border border-ink/10 px-3 text-[11px] font-semibold">
              {destination.region}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Flag code={destination.flagCode} className="h-[13px] w-[18px]" />
            <span className="text-[13px] font-semibold">{destination.country}</span>
            <span className="ml-auto text-[11.5px] font-semibold text-ink-soft">
              {destination.region}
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

          <OffersBlock
            variant="mobile"
            match={destination}
            fallback={
              <div className="mt-7 rounded-[24px] bg-shell p-5">
                <p className="text-[14px] font-bold tracking-[-0.02em]">
                  Bu yo‘nalish uchun paket hali e’lon qilinmagan
                </p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-mute">
                  Yangi takliflar Telegram kanalimizda chiqadi va shu sahifada ham
                  paydo bo‘ladi. Sanani birga tanlash uchun yozib qoldiring.
                </p>
                <Link
                  to="/tours"
                  className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-white"
                >
                  Barcha takliflar <ArrowUpRight size={13} />
                </Link>
              </div>
            }
          />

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
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
              <MapPin size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold">Mahalliy gidlar bilan</p>
              <p className="mt-0.5 text-[10.5px] text-ink-mute">
                Guruh o‘n ikkidan oshmaydi · {destination.city}
              </p>
            </div>
            <span className="ml-auto rounded-full bg-brand-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-800">
              Kichik guruh
            </span>
          </div>

          <QuickContact className="mt-5" context={destination.city} />

          <TripTerms destination={destination} className="mt-5" />

          <Link
            to="/tours"
            className="mt-6 flex h-[58px] w-full items-center justify-between rounded-full bg-ink pl-6 pr-2 text-white transition active:scale-[0.99]"
          >
            <span className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.1em] text-white/50">
                Narx va sanalar
              </span>
              <span className="text-[13px] font-semibold">Telegram’dagi takliflarda</span>
            </span>
            <span className="flex h-11 items-center rounded-full bg-white px-5 text-[12.5px] font-semibold text-ink">
              Ko‘rish
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop                                                             */
/* ------------------------------------------------------------------ */

function DesktopDestination({ destination }) {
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
                  <Sparkles size={11} /> {destination.region}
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
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                <MapPin size={18} />
              </span>
              <div>
                <p className="text-[13.5px] font-bold">Mahalliy gidlar bilan</p>
                <p className="mt-0.5 text-[11px] text-ink-mute">
                  Guruh o‘n ikkidan oshmaydi · {destination.city}
                </p>
              </div>
              <span className="ml-auto rounded-full bg-brand-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-800">
                Kichik guruh
              </span>
            </div>

            <TripTerms destination={destination} />
          </div>

          <aside className="lg:sticky lg:top-[102px] lg:self-start">
            <BookingPanel destination={destination} />
            <div className="mt-3 flex items-center justify-center gap-2 rounded-[18px] bg-sand px-4 py-3 text-[10.5px] text-ink-soft">
              <MapPin size={13} />
              {destination.city} · ko‘pi bilan 12 kishi
            </div>
            <div className="mt-3 rounded-[18px] border border-black/[0.06] bg-white p-4">
              <p className="text-[10.5px] leading-relaxed text-ink-mute">
                Savolingiz bormi? Forma to‘ldirmasdan ham yozishingiz mumkin — menejer
                ish soatlarida 10 daqiqada javob beradi.
              </p>
              <QuickContact className="mt-3" compact context={destination.city} />
            </div>
          </aside>
        </div>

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

  return (
    <>
      <MobileDestination destination={destination} />
      <DesktopDestination destination={destination} />

      <div className="mx-auto w-full max-w-[480px] px-5 pb-28 sm:max-w-[640px] md:max-w-[760px] lg:max-w-[1340px] lg:px-8 lg:pb-0">
        <ReviewsSection destination={destination} />
      </div>
    </>
  );
}
