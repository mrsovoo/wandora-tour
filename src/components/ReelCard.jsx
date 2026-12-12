import { Heart, Play } from "lucide-react";
import SmartImage from "./SmartImage";

/**
 * Vertical reel tile. Desktop and mobile use the same card; the rail variant is
 * narrower and snaps horizontally.
 */
export default function ReelCard({ reel, variant = "grid", onOpen, className = "" }) {
  return (
    <button
      type="button"
      onClick={() => onOpen?.(reel)}
      className={`group relative block overflow-hidden rounded-[22px] bg-ink text-left ${
        variant === "rail" ? "w-[154px] shrink-0 snap-start sm:w-[178px]" : "w-full"
      } ${className}`}
      aria-label={`${reel.title} — reelsni ochish`}
    >
      <div className="relative aspect-[9/14] overflow-hidden">
        <SmartImage
          src={reel.image}
          alt={reel.title}
          position={reel.position}
          className="absolute inset-0"
          imgClassName="transition-transform duration-[1200ms] group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/25" />

        <span className="absolute left-2.5 top-2.5 rounded-full bg-black/40 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-white/90 backdrop-blur">
          {reel.duration}
        </span>

        <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-white/30">
          <Play size={16} className="ml-0.5 fill-white" />
        </span>

        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/60">
            {reel.place}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[13px] font-bold leading-snug tracking-[-0.02em] text-white">
            {reel.title}
          </p>
          <span className="mt-2 inline-flex items-center gap-1 text-[9.5px] font-semibold text-white/75">
            <Heart size={10} className="fill-white/80" />
            {reel.likes.toLocaleString("en-US")}
          </span>
        </div>
      </div>
    </button>
  );
}
