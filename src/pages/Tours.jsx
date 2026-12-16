import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import DestinationCard from "../components/DestinationCard";
import FilterChips from "../components/FilterChips";
import usePageTitle from "../hooks/usePageTitle";
import FiltersSheet from "../components/FiltersSheet";
import MobileSearchBar from "../components/MobileSearchBar";
import OffersBlock from "../components/OffersBlock";
import { destinations, regions, sortOptions } from "../data/travel";

/**
 * Yo‘nalishlar va takliflar.
 *
 * Diqqat: saytda qo‘lda yozilgan (demo) tur paketlar yo‘q. Paketlar faqat
 * Telegram guruhidagi haqiqiy takliflardan keladi — `OffersBlock`.
 */

function sortList(list, sort) {
  if (sort === "Nom bo‘yicha (A–Z)") {
    return [...list].sort((a, b) => a.city.localeCompare(b.city, "uz"));
  }
  return list;
}

const matchesDestination = (destination, query) => {
  if (!query) return true;
  const needle = query.toLowerCase();
  return `${destination.city} ${destination.country} ${destination.region} ${destination.tagline || ""}`
    .toLowerCase()
    .includes(needle);
};

function EmptyResults({ onReset }) {
  return (
    <div className="rounded-[26px] border border-dashed border-ink/15 bg-white/60 p-8">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-shell">
        <Search size={18} className="text-ink-mute" />
      </span>
      <h3 className="mt-4 text-[17px] font-bold tracking-[-0.03em]">Hozircha mos yo‘nalish yo‘q</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-ink-mute">
        Shahar o‘rniga mamlakatni yozib ko‘ring yoki filtrni tozalab, hammasini ko‘ring.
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

/** Haqiqiy taklif bo‘lmasa — halol bo‘sh holat. */
function NoOffers({ compact = false }) {
  return (
    <div
      className={`rounded-[26px] bg-shell ${compact ? "p-5" : "p-6 sm:p-8"} flex flex-col items-start gap-2`}
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink">
        <Sparkles size={16} />
      </span>
      <p className="text-[15px] font-bold tracking-[-0.02em]">Hozircha e’lon qilingan paket yo‘q</p>
      <p className="max-w-[420px] text-[12px] leading-relaxed text-ink-mute">
        Yangi tur paketlar Telegram kanalimizda chiqadi va shu sahifada ham avtomatik
        paydo bo‘ladi. Hozir sizga mos sanani birga tanlaymiz — yozing.
      </p>
      <Link
        to="/boglanish"
        className="mt-1 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-white"
      >
        Bizga yozish <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}

function useToursState() {
  const [params] = useSearchParams();
  const initial = params.get("q") || "";
  const [query, setQuery] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [region, setRegion] = useState("Hammasi");
  const [sort, setSort] = useState(sortOptions[0]);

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

  const reset = () => {
    setQuery("");
    setApplied("");
    setRegion("Hammasi");
    setSort(sortOptions[0]);
  };

  return {
    query,
    setQuery,
    applied,
    setApplied,
    region,
    setRegion,
    sort,
    setSort,
    places,
    reset,
  };
}

function MobileTours() {
  usePageTitle("Yo‘nalishlar va takliflar");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { query, setQuery, applied, setApplied, region, setRegion, sort, setSort, places, reset } =
    useToursState();

  return (
    <div className="lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-5 sm:max-w-[640px] md:max-w-[760px] pt-[max(26px,env(safe-area-inset-top))]">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">— Kashf etish</p>
        <h1 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em]">
          O‘z joyingizni toping
        </h1>
        <p className="mt-2 text-[12.5px] text-ink-mute">{destinations.length} yo‘nalish</p>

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

        <OffersBlock variant="mobile" fallback={<NoOffers />} />

        <div className="mt-7 flex items-end justify-between">
          <h2 className="text-[18px] font-bold tracking-[-0.03em]">Yo‘nalishlar</h2>
          <span className="text-[11px] font-medium text-ink-mute">{places.length} joy</span>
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

        <div className="mt-7 rounded-[24px] bg-ink p-5 text-white">
          <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-white/10">
            <Sparkles size={17} />
          </span>
          <p className="mt-4 text-[15px] font-bold tracking-[-0.02em]">
            Qaror qilolmadingizmi? Qanday sayohat qilishingizni ayting.
          </p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/55">
            Ikki daqiqa, olti savol — va inson sizga mos variantni yuboradi.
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
  const { query, setQuery, applied, setApplied, region, setRegion, sort, places, reset } =
    useToursState();

  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
              — Kashf etish
            </p>
            <h1 className="mt-3 text-[40px] font-bold leading-[1.02] tracking-[-0.045em]">
              Yo‘nalishlar va takliflar.
            </h1>
            <p className="mt-3 max-w-[520px] text-[13.5px] leading-relaxed text-ink-mute">
              {destinations.length} yo‘nalish. Tur paketlar esa Telegram kanalimizda e’lon
              qilingan haqiqiy takliflardan olinadi — hech biri qo‘lda yozilmaydi.
            </p>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setApplied(query.trim());
            }}
            className="flex h-[52px] w-[320px] items-center gap-2 rounded-full bg-white px-4 ring-line"
          >
            <Search size={15} className="text-ink-mute" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Shahar yoki mamlakat"
              className="w-full bg-transparent text-[12.5px] font-medium outline-none placeholder:text-ink-mute/70"
            />
            {applied && (
              <button
                type="button"
                aria-label="Tozalash"
                onClick={() => {
                  setQuery("");
                  setApplied("");
                }}
              >
                <X size={14} className="text-ink-mute" />
              </button>
            )}
          </form>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <FilterChips items={["Hammasi", ...regions]} value={region} onChange={setRegion} />
          {(region !== "Hammasi" || applied) && (
            <button
              type="button"
              onClick={reset}
              className="h-10 rounded-full px-2 text-[11px] font-semibold text-ink-mute underline decoration-ink/25 underline-offset-4 transition hover:text-ink"
            >
              Filtrlarni tozalash
            </button>
          )}
          <span className="ml-auto text-[11.5px] text-ink-mute">{places.length} joy</span>
        </div>

        <OffersBlock variant="desktop" fallback={<NoOffers />} />

        <section className="mt-14">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Yo‘nalishlar
              </p>
              <h2 className="mt-3 text-[30px] font-bold tracking-[-0.045em]">
                Aylanib o‘tishga arziydigan joylar.
              </h2>
            </div>
          </div>

          {places.length === 0 ? (
            <div className="mt-6 max-w-[640px]">
              <EmptyResults onReset={reset} />
            </div>
          ) : (
            <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[340px]">
              {places.map((destination) => (
                <DestinationCard
                  key={destination.slug}
                  destination={destination}
                  className="min-h-[300px]"
                />
              ))}
            </div>
          )}
        </section>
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
