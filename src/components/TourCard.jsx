import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";
import SmartImage from "./SmartImage";
import HeartButton from "./HeartButton";
import { getDestination, money } from "../data/travel";

function PriceRow({ tour, compact = false }) {
  return (
    <div className={`flex items-center gap-1.5 ${compact ? "text-[10.5px]" : "text-[11.5px]"}`}>
      <Star size={compact ? 11 : 12} className="fill-ink text-ink" />
      <span className="font-bold">{tour.rating.toFixed(1)}</span>
      <span className="text-ink-mute">{tour.reviews} Reviews</span>
    </div>
  );
}

export default function TourCard({ tour, variant = "grid", className = "", onSelect }) {
  const destination = getDestination(tour.slug);
  const wishlistId = `tour:${tour.id}`;
  const href = `/destinations/${tour.slug}?tour=${tour.id}`;
  const handleClick = (event) => {
    if (onSelect) {
      event.preventDefault();
      onSelect(tour);
    }
  };

  if (variant === "rail") {
    return (
      <Link
        to={href}
        onClick={handleClick}
        className={`group block w-[238px] shrink-0 snap-start ${className}`}
      >
        <div className="relative aspect-[1.4] overflow-hidden rounded-[24px] bg-ink">
          <SmartImage
            src={tour.image}
            alt={tour.title}
            className="absolute inset-0"
            imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-60" />
          <HeartButton
            id={wishlistId}
            className="absolute right-3 top-3 h-9 w-9"
            size={16}
          />
        </div>
        <h3 className="mt-3 text-[15.5px] font-bold tracking-[-0.025em] text-ink">
          {tour.title}
        </h3>
        <p className="mt-1 text-[11.5px] text-ink-mute">
          {tour.days} Days · from{" "}
          <span className="font-semibold text-ink-soft">{money(tour.price)}</span>/person
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          <PriceRow tour={tour} compact />
          <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition group-hover:bg-ink-soft">
            <ArrowUpRight size={15} />
          </span>
        </div>
      </Link>
    );
  }

  if (variant === "list") {
    return (
      <Link
        to={href}
        onClick={handleClick}
        className={`group flex gap-3 rounded-[24px] bg-white p-2.5 ring-line ${className}`}
      >
        <div className="relative h-[108px] w-[108px] shrink-0 overflow-hidden rounded-[18px] bg-ink">
          <SmartImage src={tour.image} alt={tour.title} className="absolute inset-0" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col py-1 pr-1.5">
          <div className="flex items-start gap-2">
            <h3 className="min-w-0 flex-1 truncate text-[14.5px] font-bold tracking-[-0.02em]">
              {tour.title}
            </h3>
            <HeartButton id={wishlistId} tone="ghost" size={15} className="h-8 w-8" />
          </div>
          <p className="mt-0.5 truncate text-[11px] text-ink-mute">
            {destination?.country} · {tour.days} days · {tour.nextDate}
          </p>
          <div className="mt-auto flex items-end justify-between">
            <PriceRow tour={tour} compact />
            <p className="text-[13px] font-extrabold tracking-tight">
              {money(tour.price)}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={href}
      onClick={handleClick}
      className={`group flex flex-col rounded-[26px] border border-black/[0.05] bg-white p-3 transition duration-500 hover:-translate-y-1 hover:shadow-card ${className}`}
    >
      <div className="relative aspect-[1.45] overflow-hidden rounded-[19px] bg-ink">
        <SmartImage
          src={tour.image}
          alt={tour.title}
          className="absolute inset-0"
          imgClassName="transition-transform duration-[900ms] group-hover:scale-[1.06]"
        />
        {tour.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink backdrop-blur">
            {tour.tag}
          </span>
        )}
        <HeartButton
          id={wishlistId}
          className="absolute right-3 top-3 h-9 w-9"
          size={16}
        />
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <div className="flex items-start gap-3">
          <h3 className="text-[16.5px] font-bold leading-snug tracking-[-0.025em]">
            {tour.title}
          </h3>
          <ArrowUpRight
            size={17}
            className="ml-auto mt-1 shrink-0 text-ink-mute transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
          />
        </div>
        <p className="mt-1 text-[11.5px] text-ink-mute">
          {destination?.city}, {destination?.country} · {tour.days} days
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-ink-mute">from</p>
            <p className="text-[17px] font-extrabold leading-tight tracking-tight">
              {money(tour.price)}
              <span className="text-[10.5px] font-medium text-ink-mute"> /person</span>
            </p>
          </div>
          <div className="text-right">
            <PriceRow tour={tour} compact />
            <p className="mt-1 text-[10px] text-ink-mute">Next: {tour.nextDate}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
