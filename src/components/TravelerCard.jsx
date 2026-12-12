import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import Flag from "./Flag";
import { getDestination } from "../data/travel";
import { travelerStatus } from "../data/travelers";

export function initials(name) {
  return (
    String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?"
  );
}

export default function TravelerCard({ traveler, variant = "grid", className = "" }) {
  const destination = getDestination(traveler.slug);
  const meta = travelerStatus[traveler.status] || travelerStatus.planned;
  if (!destination) return null;

  return (
    <Link
      to={`/destinations/${destination.slug}`}
      className={`group flex flex-col rounded-[22px] border border-black/[0.05] bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-card ${
        variant === "rail" ? "w-[258px] shrink-0 snap-start" : ""
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-800 text-[12px] font-bold text-white">
          {initials(traveler.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-[12px] font-bold">
            {traveler.name}
            {traveler.mine && (
              <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-brand-800">
                Siz
              </span>
            )}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-mute">
            <MapPin size={9} /> {traveler.from}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[8.5px] font-bold ring-1 ${meta.chip}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </span>
      </div>

      <div className="mt-3.5 flex items-center gap-2.5 rounded-[14px] bg-shell/70 px-3 py-2.5">
        <Flag code={destination.flagCode} className="h-5 w-7 rounded-[4px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-semibold tracking-[-0.01em]">
            {destination.city}, {destination.country}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-ink-mute">
            <CalendarDays size={9} /> {traveler.dates}
          </p>
        </div>
        <ArrowUpRight
          size={14}
          className="shrink-0 text-ink-mute transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
        />
      </div>

      {traveler.note && (
        <p className="mt-2.5 line-clamp-2 text-[10.5px] leading-relaxed text-ink-mute">
          {traveler.note}
        </p>
      )}
    </Link>
  );
}
