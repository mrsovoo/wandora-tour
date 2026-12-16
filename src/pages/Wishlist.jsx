import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Heart } from "lucide-react";
import DestinationCard from "../components/DestinationCard";
import HeartButton from "../components/HeartButton";
import { destinations } from "../data/travel";
import usePageTitle from "../hooks/usePageTitle";
import { useApp } from "../store/AppContext";

function EmptyWishlist({ compact = false }) {
  return (
    <div
      className={`flex flex-col items-center rounded-[30px] border border-dashed border-ink/15 bg-white/60 text-center ${
        compact ? "px-6 py-12" : "px-8 py-16"
      }`}
    >
      <span className="relative grid h-16 w-16 place-items-center rounded-full bg-white ring-line">
        <Heart size={24} strokeWidth={1.6} className="text-ink" />
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-brand" />
      </span>
      <h2 className="mt-5 text-[20px] font-bold tracking-[-0.035em]">
        Hozircha bo‘sh
      </h2>
      <p className="mt-2 max-w-[300px] text-[12.5px] leading-relaxed text-ink-mute">
        Istalgan yo‘nalish yoki safardagi yurakni bosing — u shu yerga tushadi.
        Unutishga tayyor bo‘lmagan joylaringiz uchun otkritkalar taxtasi.
      </p>
      <Link
        to="/tours"
        className="mt-6 flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[12.5px] font-semibold text-white"
      >
        Kashf etishni boshlash <ArrowRight size={15} />
      </Link>
    </div>
  );
}

export default function Wishlist() {
  usePageTitle("Saqlanganlar");
  const { saved, count } = useApp();

  const savedPlaces = destinations.filter((destination) =>
    saved.includes(`dest:${destination.slug}`)
  );
  const empty = savedPlaces.length === 0;

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <div className="mx-auto w-full max-w-[480px] px-5 sm:max-w-[640px] md:max-w-[760px] pt-[max(26px,env(safe-area-inset-top))]">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
            — Sizning ro‘yxatingiz
          </p>
          <div className="mt-2 flex items-end justify-between">
            <h1 className="text-[28px] font-bold leading-none tracking-[-0.045em]">
              Saqlanganlar
            </h1>
            <span className="rounded-full bg-white px-3 py-1.5 text-[10.5px] font-bold ring-line">
              {count} ta
            </span>
          </div>

          {empty ? (
            <>
              <div className="mt-6">
                <EmptyWishlist compact />
              </div>
              <div className="mt-8 flex items-end justify-between">
                <h2 className="text-[16px] font-bold tracking-[-0.03em]">
                  Hozir mashhur
                </h2>
                <Link
                  to="/tours"
                  className="text-[11.5px] font-semibold underline decoration-ink/25 underline-offset-4"
                >
                  Barchasi
                </Link>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {destinations.slice(0, 4).map((destination) => (
                  <DestinationCard
                    key={destination.slug}
                    destination={destination}
                    className="aspect-[3/3.85]"
                  />
                ))}
              </div>
            </>
          ) : (
            <>
              {savedPlaces.length > 0 && (
                <>
                  <h2 className="mt-7 text-[16px] font-bold tracking-[-0.03em]">
                    Yo‘nalishlar
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {savedPlaces.map((destination) => (
                      <DestinationCard
                        key={destination.slug}
                        destination={destination}
                        className="aspect-[3/3.85]"
                      />
                    ))}
                  </div>
                </>
              )}

            </>
          )}
        </div>
      </div>
    </>
  );
}
