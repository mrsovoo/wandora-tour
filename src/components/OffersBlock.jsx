import { useEffect, useState } from "react";
import { CalendarDays, Clock, ExternalLink, Send, Sparkles, X } from "lucide-react";
import SmartImage from "./SmartImage";
import { fetchOffers } from "../lib/reelsApi";

/**
 * Tur takliflari — jamoa guruhining maxsus topikidan keladi.
 * Bot postni saytga yozadi va Telegram kanaliga nusxalaydi.
 */

const SHORT_MONTHS = [
  "yanv",
  "fev",
  "mart",
  "apr",
  "may",
  "iyun",
  "iyul",
  "avg",
  "sen",
  "okt",
  "noy",
  "dek",
];

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()}-${SHORT_MONTHS[date.getMonth()]}`;
}

function Meta({ offer, className = "" }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-ink-mute ${className}`}>
      {offer.dates && (
        <span className="inline-flex items-center gap-1">
          <CalendarDays size={11} /> {offer.dates}
        </span>
      )}
      {offer.duration && (
        <span className="inline-flex items-center gap-1">
          <Clock size={11} /> {offer.duration}
        </span>
      )}
      <span>{formatDate(offer.createdAt)}</span>
    </div>
  );
}

function OfferCard({ offer, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(offer)}
      className="group flex w-full flex-col overflow-hidden rounded-[22px] border border-black/[0.05] bg-white text-left transition duration-500 hover:-translate-y-1 hover:shadow-card"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink">
        <SmartImage src={offer.image} alt={offer.title} className="absolute inset-0" />
        {!offer.image && (
          <span className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-900 via-ink to-black text-white/40">
            <Sparkles size={20} />
          </span>
        )}
        {offer.price && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold tabular-nums text-ink shadow-sm backdrop-blur">
            {offer.price}
          </span>
        )}
        {offer.video && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-black/55 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-white backdrop-blur">
            video
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="clamp-2 text-[13px] font-bold leading-snug tracking-[-0.02em]">
          {offer.title}
        </h3>
        {offer.text && offer.text !== offer.title && (
          <p className="mt-1 clamp-2 text-[10.5px] leading-relaxed text-ink-mute">{offer.text}</p>
        )}
        <Meta offer={offer} className="mt-auto pt-2.5" />
      </div>
    </button>
  );
}

function OfferSheet({ offer, onClose }) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={offer.title}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[26px] bg-paper text-ink shadow-[0_-20px_60px_rgba(0,0,0,0.35)] sm:rounded-[26px]"
      >
        <div className="relative shrink-0 bg-ink">
          {offer.video ? (
            <video
              src={offer.video}
              poster={offer.image || undefined}
              controls
              playsInline
              autoPlay
              className="max-h-[46vh] w-full bg-black object-contain"
            />
          ) : offer.image ? (
            <img src={offer.image} alt={offer.title} className="max-h-[46vh] w-full object-cover" />
          ) : (
            <div className="grid h-[120px] place-items-center text-white/40">
              <Sparkles size={22} />
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition active:scale-90"
          >
            <X size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {offer.price && (
              <span className="rounded-full bg-brand-50 px-3 py-1 text-[12px] font-bold tabular-nums text-brand-700">
                {offer.price}
              </span>
            )}
            <Meta offer={offer} />
          </div>
          <h2 className="mt-3 text-[19px] font-bold leading-tight tracking-[-0.03em]">
            {offer.title}
          </h2>
          {offer.text && (
            <p className="mt-2.5 whitespace-pre-wrap text-[12.5px] leading-relaxed text-ink-soft">
              {offer.text}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-black/[0.07] bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
          {offer.channelUrl && (
            <a
              href={offer.channelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-[12px] font-semibold text-white"
            >
              <Send size={14} /> Telegram’da ko‘rish
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-5 text-[12px] font-semibold ${
              offer.channelUrl ? "" : "flex-1 bg-ink text-white"
            }`}
          >
            <ExternalLink size={14} /> Yopish
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OffersBlock({
  variant = "mobile",
  fallback = null,
  match = null,
  title = "Yangi takliflar",
}) {
  const [offers, setOffers] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchOffers()
      .then((list) => {
        if (alive) setOffers(Array.isArray(list) ? list : []);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const isDesktop = variant === "desktop";

  // Yo‘nalish sahifasida faqat shu joy haqidagi haqiqiy takliflar ko‘rsatiladi.
  const needles = match
    ? [match.city, match.country, match.slug].filter(Boolean).map((value) => String(value).toLowerCase())
    : [];
  const list = needles.length
    ? offers.filter((offer) => {
        const haystack = `${offer.title || ""} ${offer.text || ""}`.toLowerCase();
        return needles.some((needle) => haystack.includes(needle));
      })
    : offers;

  if (!list.length) {
    // Yuklanmaguncha hech narsa ko‘rsatmaymiz — bo‘sh holat “miltillamasin”.
    if (!loaded) return null;
    return fallback ? <div className={isDesktop ? "mt-10" : "mt-7"}>{fallback}</div> : null;
  }

  return (
    <>
      <section className={isDesktop ? "mt-10" : "mt-7"}>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
              — Telegram’dan
            </p>
            <h2
              className={`mt-1 font-bold tracking-[-0.035em] ${
                isDesktop ? "text-[26px]" : "text-[18px]"
              }`}
            >
              {title}
            </h2>
          </div>
          <span className="text-[11px] font-medium text-ink-mute">{list.length} taklif</span>
        </div>

        <div
          className={
            isDesktop
              ? "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
              : "mt-3.5 grid grid-cols-2 gap-3"
          }
        >
          {list.map((offer) => (
            <OfferCard key={offer.id} offer={offer} onOpen={setActive} />
          ))}
        </div>
      </section>

      {active && <OfferSheet offer={active} onClose={() => setActive(null)} />}
    </>
  );
}
