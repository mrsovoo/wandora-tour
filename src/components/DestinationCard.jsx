import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";
import SmartImage from "./SmartImage";
import HeartButton from "./HeartButton";
import { useMoney } from "../lib/currency";

export default function DestinationCard({
  destination,
  featured = false,
  priority = false,
  className = "",
}) {
  const money = useMoney();

  return (
    <Link
      to={`/destinations/${destination.slug}`}
      className={`group relative block overflow-hidden rounded-[28px] bg-ink ${className}`}
    >
      <SmartImage
        src={destination.cover}
        alt={`${destination.city}, ${destination.country}`}
        position={destination.position}
        priority={priority}
        className="absolute inset-0"
        imgClassName="scale-[1.01] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20" />
      <HeartButton
        id={`dest:${destination.slug}`}
        className="absolute right-4 top-4 z-20"
      />

      <div className={`absolute inset-x-0 bottom-0 z-10 ${featured ? "p-7" : "p-4 lg:p-5"}`}>
        <p className={`uppercase tracking-[0.18em] text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)] ${featured ? "text-[9.5px]" : "text-[8.5px] lg:text-[9.5px]"}`}>
          {featured
            ? `${destination.country} · ${destination.region}`
            : destination.country}
        </p>
        <h3
          className={`mt-1.5 font-bold leading-[1.02] tracking-[-0.035em] text-white drop-shadow-[0_1px_10px_rgba(0,0,0,0.35)] ${
            featured ? "text-[34px] xl:text-[40px]" : "text-[21px] lg:text-[23px]"
          }`}
        >
          {destination.city}
        </h3>
        <div className={`flex items-center gap-1.5 ${featured ? "mt-3.5 gap-2" : "mt-3"}`}>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-white/95 font-bold text-ink ${
              featured ? "h-7 px-2.5 text-[11px]" : "h-5 px-2 text-[9.5px]"
            }`}
          >
            <Star size={featured ? 11 : 9} className="fill-ink text-ink" />
            {destination.rating.toFixed(1)}
          </span>
          <span
            className={`whitespace-nowrap text-white/70 ${
              featured ? "text-[11px]" : "text-[9.5px] lg:text-[10px]"
            }`}
          >
            {money(destination.price)} dan
          </span>
          <span className="ml-auto hidden h-9 w-9 translate-y-1 place-items-center rounded-full bg-white text-ink opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:grid">
            <ArrowUpRight size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}
