import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import DestinationCard from "../components/DestinationCard";
import FilterChips from "../components/FilterChips";
import usePageTitle from "../hooks/usePageTitle";
import FiltersSheet from "../components/FiltersSheet";
import MobileSearchBar from "../components/MobileSearchBar";
import TourCard from "../components/TourCard";
import OffersBlock from "../components/OffersBlock";
import TourFilters, { matchesDuration } from "../components/TourFilters";
import CurrencyToggle from "../components/CurrencyToggle";
import { destinations, getDestination, regions, sortOptions, tours } from "../data/travel";

const PRICE_FLOOR = Math.min(...tours.map((tour) => tour.price));
const PRICE_CEILING = Math.max(...tours.map((tour) => tour.price));

function sortList(list, sort) {
  if (sort === "Reyting bo‘yicha") {
    return [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  }
  if (sort === "Narx: arzondan qimmatga") {
    return [...list].sort((a, b) => a.price - b.price);
  }
  return list;
}

const matchesDestination = (destination, query) => {
  if (!query) return true;
  const needle = query.toLowerCase();
  return `${destination.city} ${destination.country} ${destination.region}`
    .toLowerCase()
    .includes(needle);
};

const matchesTour = (tour, destination, query) => {
  if (!query) return true;
  const needle = query.toLowerCase();
  return `${tour.title} ${destination?.city} ${destination?.country}`
    .toLowerCase()
    .includes(needle);
};

/** Tur tipi, davomiylik va narx bo‘yicha qo‘shimcha filtr. */
const passesExtraFilters = (tour, { types, duration, maxPrice }) => {
  if (types.length && !types.some((type) => (tour.type || []).includes(type))) return false;
  if (!matchesDuration(tour.days, duration)) return false;
  if (maxPrice && tour.price > maxPrice) return false;
  return true;
};

function EmptyResults({ onReset }) {
  return (
    <div className="rounded-[26px] border border-dashed border-ink/15 bg-white/60 p-8">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-shell">
        <Search size={18} className="text-ink-mute" />
      </span>
      <h3 className="mt-4 text-[17px] font-bold tracking-[-0.03em]">
        Hozircha mos safar yo‘q
      </h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-ink-mute">
        Shahar o‘rniga mamlakatni yozib ko‘ring yoki filtrlarni tozalab, hammasini ko‘ring.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 h-11 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
      >
        Hammasini tozalash
      </button>
    </div>
  );
}

function MobileTours() {
  usePageTitle("Yo‘nalishlar va safarlar");
  const [params] = useSearchParams();
  const initial = params.get("q") || "";
  const [query, setQuery] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [region, setRegion] = useState("Hammasi");
  const [sort, setSort] = useState("Tavsiya etilgan");
  const [types, setTypes] = useState([]);
  const [duration, setDuration] = useState("any");
  const [maxPrice, setMaxPrice] = useState(PRICE_CEILING);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const places = useMemo(
    () =>
      sortList(
        destinations.filter(
          (destination) =>
            (region === "Hammasi" || destination.region === region) &&
            matchesDestination(destination, applied)
        ),
        sort
      ),
    [region, applied, sort]
  );

  const tourList = useMemo(
    () =>
      tours.filter((tour) => {
        const destination = getDestination(tour.slug);
        return (
          (region === "Hammasi" || destination?.region === region) &&
          matchesTour(tour, destination, applied) &&
          passesExtraFilters(tour, { types, duration, maxPrice })
        );
      }),
    [region, applied, types, duration, maxPrice]
  );

  const extraCount = (types.length ? 1 : 0) + (duration !== "any" ? 1 : 0) + (maxPrice < PRICE_CEILING ? 1 : 0);

  const resetExtras = () => {
    setTypes([]);
    setDuration("any");
    setMaxPrice(PRICE_CEILING);
  };

  const reset = () => {
    setQuery("");
    setApplied("");
    setRegion("Hammasi");
    setSort("Tavsiya etilgan");
    resetExtras();
  };

  return (
    <div className="lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-5 sm:max-w-[640px] md:max-w-[760px] pt-[max(26px,env(safe-area-inset-top))]">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
          — Kashf etish
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em]">
          O‘z joyingizni toping
        </h1>
        <p className="mt-2 text-[12.5px] text-ink-mute">
          {destinations.length} yo‘nalish · {tours.length} tayyor safar
        </p>

        <div className="mt-5">
          <MobileSearchBar
            value={query}
            onChange={setQuery}
            onSubmit={() => setApplied(query.trim())}
            onFilter={() => setFiltersOpen(true)}
          />
        </div>

        <FilterChips
          items={["Hammasi", ...regions]}
          value={region}
          onChange={setRegion}
          className="-mx-5 mt-4 px-5"
        />

        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
          <TourFilters
            types={types}
            onTypes={setTypes}
            duration={duration}
            onDuration={setDuration}
            maxPrice={maxPrice}
            onMaxPrice={setMaxPrice}
            priceCeiling={{ min: PRICE_FLOOR, max: PRICE_CEILING }}
            activeCount={extraCount}
            onReset={resetExtras}
            compact
          />
        </div>

        {applied && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setApplied("");
            }}
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[11px] font-semibold ring-line"
          >
            “{applied}” <X size={12} />
          </button>
        )}

        <OffersBlock variant="mobile" />

        <div className="mt-6 flex items-end justify-between">
          <h2 className="text-[18px] font-bold tracking-[-0.03em]">Yo‘nalishlar</h2>
          <span className="text-[11px] font-medium text-ink-mute">
            {places.length} joy
          </span>
        </div>

        {places.length === 0 ? (
          <div className="mt-4">
            <EmptyResults onReset={reset} />
          </div>
        ) : (
          <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {places.map((destination) => (
              <DestinationCard
                key={destination.slug}
                destination={destination}
                className="aspect-[3/3.85]"
              />
            ))}
          </div>
        )}

        <div className="mt-8 flex items-end justify-between gap-3">
          <h2 className="text-[18px] font-bold tracking-[-0.03em]">Safarlar</h2>
          <div className="flex items-center gap-2">
            <CurrencyToggle />
            <span className="text-[11px] font-medium text-ink-mute">
              {tourList.length} safar
            </span>
          </div>
        </div>

        <div className="mt-3.5 space-y-2.5">
          {tourList.map((tour) => (
            <TourCard key={tour.id} tour={tour} variant="list" />
          ))}
          {tourList.length === 0 && (
            <p className="rounded-[20px] bg-white p-5 text-[12px] text-ink-mute ring-line">
              Bu filtrga mos safar yo‘q — boshqa hududni sinab ko‘ring.
            </p>
          )}
        </div>

        <div className="mt-7 rounded-[24px] bg-ink p-5 text-white">
          <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-white/10">
            <Sparkles size={17} />
          </span>
          <p className="mt-4 text-[15px] font-bold tracking-[-0.02em]">
            Qaror qilolmadingizmi? Qanday sayohat qilishingizni ayting.
          </p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/55">
            Ikki daqiqa, olti savol — va inson sizga mos uchta safarni yuboradi.
          </p>
          <Link
            to="/profile"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[11.5px] font-semibold text-ink"
          >
            Testni boshlash <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      <FiltersSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        region={region}
        sort={sort}
        onApply={(nextRegion, nextSort) => {
          setRegion(nextRegion);
          setSort(nextSort);
        }}
      />
    </div>
  );
}

function DesktopTours() {
  const [params] = useSearchParams();
  const initial = params.get("q") || "";
  const [query, setQuery] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [region, setRegion] = useState("Hammasi");
  const [sort, setSort] = useState("Tavsiya etilgan");
  const [types, setTypes] = useState([]);
  const [duration, setDuration] = useState("any");
  const [maxPrice, setMaxPrice] = useState(PRICE_CEILING);

  const places = useMemo(
    () =>
      sortList(
        destinations.filter(
          (destination) =>
            (region === "Hammasi" || destination.region === region) &&
            matchesDestination(destination, applied)
        ),
        sort
      ),
    [region, applied, sort]
  );

  const tourList = useMemo(
    () =>
      tours.filter((tour) => {
        const destination = getDestination(tour.slug);
        return (
          (region === "Hammasi" || destination?.region === region) &&
          matchesTour(tour, destination, applied) &&
          passesExtraFilters(tour, { types, duration, maxPrice })
        );
      }),
    [region, applied, types, duration, maxPrice]
  );

  const extraCount = (types.length ? 1 : 0) + (duration !== "any" ? 1 : 0) + (maxPrice < PRICE_CEILING ? 1 : 0);

  const resetExtras = () => {
    setTypes([]);
    setDuration("any");
    setMaxPrice(PRICE_CEILING);
  };

  const reset = () => {
    setQuery("");
    setApplied("");
    setRegion("Hammasi");
    setSort("Tavsiya etilgan");
    resetExtras();
  };

  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
              — To‘liq ro‘yxat
            </p>
            <h1 className="mt-3 text-[52px] font-bold leading-[0.98] tracking-[-0.05em]">
              O‘zingizga mos
              <br />
              safarni toping.
            </h1>
            <p className="mt-4 max-w-[430px] text-[13.5px] leading-relaxed text-ink-mute">
              Biz taklif qiladigan har bir yo‘nalish, joy qolgan har bir sana.
              Hudud bo‘yicha filtrlang yoki qayta-qayta qaytib kelayotgan joyingizni
              qidiring.
            </p>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setApplied(query.trim());
            }}
            className="flex h-[58px] w-[430px] max-w-full items-center gap-2 rounded-full border border-black/[0.07] bg-white pl-5 pr-2 transition focus-within:border-ink/25"
          >
            <Search size={18} className="shrink-0 text-ink-mute" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Shahar yoki mamlakat qidirish"
              aria-label="Shahar yoki mamlakat qidirish"
              className="h-full min-w-0 flex-1 bg-transparent text-[13px] font-medium outline-none"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
            >
              Qidirish
            </button>
          </form>
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <FilterChips
            items={["Hammasi", ...regions]}
            value={region}
            onChange={setRegion}
          />
          <span className="mx-1 h-6 w-px bg-ink/10" />
          <label className="flex h-10 items-center gap-2 rounded-full border border-black/[0.07] bg-white px-4 text-[11.5px] font-semibold">
            <span className="text-ink-mute">Tartib</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="appearance-none bg-transparent pr-1 text-[11.5px] font-semibold outline-none"
            >
              {sortOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          {applied && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setApplied("");
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-white"
            >
              “{applied}” <X size={12} />
            </button>
          )}
          <span className="ml-auto flex items-center gap-3 text-[11.5px] text-ink-mute">
            {places.length} joy · {tourList.length} safar
            <CurrencyToggle />
          </span>
        </div>

        <div className="mt-3">
          <TourFilters
            types={types}
            onTypes={setTypes}
            duration={duration}
            onDuration={setDuration}
            maxPrice={maxPrice}
            onMaxPrice={setMaxPrice}
            priceCeiling={{ min: PRICE_FLOOR, max: PRICE_CEILING }}
            activeCount={extraCount}
            onReset={resetExtras}
          />
        </div>

        <OffersBlock variant="desktop" />

        {places.length === 0 && tourList.length === 0 ? (
          <div className="mx-auto mt-8 max-w-[640px]">
            <EmptyResults onReset={reset} />
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[350px]">
              {places.map((destination) => (
                <DestinationCard
                  key={destination.slug}
                  destination={destination}
                  className="min-h-[300px]"
                />
              ))}
            </div>

            <section className="mt-16">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                    — Tanlangan safarlar
                  </p>
                  <h2 className="mt-3 text-[30px] font-bold tracking-[-0.045em]">
                    Bu mavsumda qo‘shilishingiz mumkin bo‘lgan safarlar.
                  </h2>
                </div>
                <span className="text-[11.5px] text-ink-mute">
                  {tourList.length} ta mavjud
                </span>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tourList.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default function Tours() {
  return (
    <>
      <MobileTours />
      <DesktopTours />
    </>
  );
}
