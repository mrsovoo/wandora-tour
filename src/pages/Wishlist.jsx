import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Heart, Star } from "lucide-react";
import DestinationCard from "../components/DestinationCard";
import HeartButton from "../components/HeartButton";
import SmartImage from "../components/SmartImage";
import TourCard from "../components/TourCard";
import { destinations, getDestination, tours } from "../data/travel";
import { useMoney } from "../lib/currency";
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

function SavedTourRow({ tour }) {
  const money = useMoney();
  const destination = getDestination(tour.slug);
  return (
    <Link
      to={`/destinations/${tour.slug}`}
      className="group flex items-center gap-3 rounded-[22px] bg-white p-2.5 ring-line"
    >
      <SmartImage
        src={tour.image}
        alt={tour.title}
        className="h-[76px] w-[76px] shrink-0 rounded-[16px]"
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[13.5px] font-bold tracking-[-0.02em]">
          {tour.title}
        </h3>
        <p className="mt-0.5 truncate text-[11px] text-ink-mute">
          {destination?.city} · {tour.days} kun · {money(tour.price)} dan
        </p>
        <span className="mt-1.5 inline-flex items-center gap-1 text-[10.5px]">
          <Star size={10} className="fill-ink text-ink" />
          <span className="font-bold">{tour.rating.toFixed(1)}</span>
          <span className="text-ink-mute">({tour.reviews})</span>
        </span>
      </div>
      <HeartButton id={`tour:${tour.id}`} tone="ghost" size={15} className="h-9 w-9" />
      <ArrowUpRight size={15} className="mr-1 shrink-0 text-ink-mute" />
    </Link>
  );
}

export default function Wishlist() {
  usePageTitle("Saqlanganlar");
  const { saved, count } = useApp();

  const savedPlaces = destinations.filter((destination) =>
    saved.includes(`dest:${destination.slug}`)
  );
  const savedTours = tours.filter((tour) => saved.includes(`tour:${tour.id}`));
  const empty = savedPlaces.length === 0 && savedTours.length === 0;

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

              {savedTours.length > 0 && (
                <>
                  <h2 className="mt-8 text-[16px] font-bold tracking-[-0.03em]">
                    Safarlar
                  </h2>
                  <div className="mt-3 space-y-2.5">
                    {savedTours.map((tour) => (
                      <SavedTourRow key={tour.id} tour={tour} />
                    ))}
                  </div>
                </>
              )}

              <Link
                to="/tours"
                className="mt-7 flex h-[52px] items-center justify-between rounded-full bg-white pl-5 pr-1.5 ring-line"
              >
                <span className="text-[12.5px] font-semibold">
                  Yana saqlashga arziydigan joy toping
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
                  <ArrowRight size={16} />
                </span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        <div className="mx-auto w-full max-w-[1340px] px-8 pt-12">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Keyinroq uchun
              </p>
              <h1 className="mt-3 text-[48px] font-bold leading-none tracking-[-0.05em]">
                Saqlanganlaringiz
              </h1>
              <p className="mt-3 text-[13.5px] text-ink-mute">
                {count} ta saqlangan joy.
              </p>
            </div>
            <Link
              to="/tours"
              className="group flex shrink-0 items-center gap-2 text-[12.5px] font-semibold"
            >
              Hammasini ko‘rish
              <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </div>

          {empty ? (
            <>
              <div className="mx-auto mt-8 max-w-[560px]">
                <EmptyWishlist />
              </div>
              <section className="mt-12">
                <h2 className="text-[16px] font-bold tracking-[-0.03em]">
                  Hozir mashhur
                </h2>
                <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[300px]">
                  {destinations.slice(0, 4).map((destination) => (
                    <DestinationCard
                      key={destination.slug}
                      destination={destination}
                      className="min-h-[260px]"
                    />
                  ))}
                </div>
              </section>
            </>
          ) : (
            <>
              {savedPlaces.length > 0 && (
                <section className="mt-10">
                  <h2 className="text-[16px] font-bold tracking-[-0.03em]">
                    Yo‘nalishlar
                  </h2>
                  <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[330px]">
                    {savedPlaces.map((destination) => (
                      <DestinationCard
                        key={destination.slug}
                        destination={destination}
                        className="min-h-[280px]"
                      />
                    ))}
                  </div>
                </section>
              )}

              {savedTours.length > 0 && (
                <section className="mt-14">
                  <h2 className="text-[16px] font-bold tracking-[-0.03em]">Safarlar</h2>
                  <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {savedTours.map((tour) => (
                      <TourCard key={tour.id} tour={tour} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
