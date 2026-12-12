import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Play,
  X,
} from "lucide-react";
import SmartImage from "./SmartImage";

export default function ReelViewer({ items, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, startIndex), Math.max(0, items.length - 1))
  );
  const [liked, setLiked] = useState(() => new Set());
  const reel = items[index];

  const go = (step) =>
    setIndex((current) => (current + step + items.length) % items.length);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, onClose]);

  if (!reel) return null;

  const isLiked = liked.has(reel.id);
  const likeCount = reel.likes + (isLiked ? 1 : 0);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/80 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={reel.title}
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[94vh] w-full max-w-[880px] flex-col overflow-y-auto rounded-[26px] bg-ink text-white shadow-float md:flex-row md:overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="absolute right-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/70"
        >
          <X size={16} />
        </button>

        <div className="relative flex shrink-0 items-center justify-center bg-black md:flex-1">
          <div className="relative aspect-[9/16] h-[62vh] overflow-hidden sm:h-[76vh] md:h-[640px]">
            {reel.video ? (
              <video
                key={reel.id}
                src={reel.video}
                poster={reel.image}
                className="h-full w-full object-cover"
                autoPlay
                controls
                playsInline
              />
            ) : (
              <SmartImage
                key={reel.id}
                src={reel.image}
                alt={reel.title}
                position={reel.position}
                className="absolute inset-0"
                imgClassName="reel-drift"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

            <div className="absolute bottom-4 left-4 right-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
                {reel.place}
              </p>
              <h2 className="mt-0.5 text-[21px] font-bold leading-tight tracking-[-0.03em]">
                {reel.title}
              </h2>
              <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] text-white/65">
                <Play size={10} className="fill-white/70" /> {reel.duration} · {reel.author}
              </p>
            </div>

            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Oldingi reel"
              className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/60"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Keyingi reel"
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/60"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>

        <div className="flex w-full flex-col p-5 md:w-[300px] md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[12px] font-bold">
              {reel.author
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold">{reel.author}</p>
              <p className="text-[10px] text-white/50">Wandora sayohatchisi</p>
            </div>
          </div>

          <p className="mt-4 text-[12.5px] leading-relaxed text-white/75">{reel.caption}</p>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setLiked((current) => {
                  const next = new Set(current);
                  if (next.has(reel.id)) next.delete(reel.id);
                  else next.add(reel.id);
                  return next;
                })
              }
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold transition ${
                isLiked ? "bg-brand text-white" : "bg-white/10 text-white hover:bg-white/15"
              }`}
            >
              <Heart size={13} className={isLiked ? "fill-white" : ""} />
              {likeCount.toLocaleString("en-US")}
            </button>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-[11px] text-white/70">
              <MapPin size={12} /> {index + 1}/{items.length}
            </span>
          </div>

          {items.length > 1 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">
                Keyingi reels
              </p>
              <div className="mt-2 space-y-1">
                {[1, 2].map((offset) => {
                  const nextIndex = (index + offset) % items.length;
                  const next = items[nextIndex];
                  if (!next || next.id === reel.id) return null;
                  return (
                    <button
                      key={next.id}
                      type="button"
                      onClick={() => setIndex(nextIndex)}
                      className="flex w-full items-center gap-2.5 rounded-[12px] p-1.5 text-left transition hover:bg-white/5"
                    >
                      <SmartImage
                        src={next.image}
                        alt=""
                        className="h-10 w-[34px] shrink-0 rounded-[7px]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold">
                          {next.title}
                        </span>
                        <span className="mt-0.5 block text-[9px] text-white/45">
                          {next.duration} · {next.place.split(",")[0]}
                        </span>
                      </span>
                      <Play size={11} className="shrink-0 fill-white/60 text-white/60" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <Link
            to={`/destinations/${reel.slug}`}
            onClick={onClose}
            className="mt-auto inline-flex h-11 items-center justify-between rounded-full bg-white pl-4 pr-1.5 text-[11.5px] font-bold text-ink transition hover:bg-brand-50"
          >
            {reel.place.split(",")[0]} safari
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-white">
              <ArrowUpRight size={14} />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
