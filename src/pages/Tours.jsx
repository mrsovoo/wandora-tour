import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import DestinationCard from "../components/DestinationCard";
import FilterChips from "../components/FilterChips";
import usePageTitle from "../hooks/usePageTitle";
import FiltersSheet from "../components/FiltersSheet";
import MobileSearchBar from "../components/MobileSearchBar";
import TourCard from "../components/TourCard";
import { destinations, getDestination, regions, tours } from "../data/travel";

function sortList(list, sort) {
  if (sort === "Top rated") {
    return [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  }
  if (sort === "Price: low to high") {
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

function EmptyResults({ onReset }) {
  return (
    <div className="rounded-[26px] border border-dashed border-ink/15 bg-white/60 p-8">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-shell">
        <Search size={18} className="text-ink-mute" />
      </span>
      <h3 className="mt-4 text-[17px] font-bold tracking-[-0.03em]">
        No trips match that yet
      </h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-ink-mute">
        Try a country instead of a city, or clear the filters to see everything we run.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 h-11 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
      >
        Clear everything
      </button>
    </div>
  );
}

function MobileTours() {
  usePageTitle("Destinations & tours");
  const [params] = useSearchParams();
  const initial = params.get("q") || "";
  const [query, setQuery] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [region, setRegion] = useState("All");
  const [sort, setSort] = useState("Recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const places = useMemo(
    () =>
      sortList(
        destinations.filter(
          (destination) =>
            (region === "All" || destination.region === region) &&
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
          (region === "All" || destination?.region === region) &&
          matchesTour(tour, destination, applied)
        );
      }),
    [region, applied]
  );

  const reset = () => {
    setQuery("");
    setApplied("");
    setRegion("All");
    setSort("Recommended");
  };

  return (
    <div className="lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-5 pt-[max(26px,env(safe-area-inset-top))]">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
          — Explore
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em]">
          Find your place
        </h1>
        <p className="mt-2 text-[12.5px] text-ink-mute">
          {destinations.length} destinations · {tours.length} curated tours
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
          items={["All", ...regions]}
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

        <div className="mt-6 flex items-end justify-between">
          <h2 className="text-[18px] font-bold tracking-[-0.03em]">Destinations</h2>
          <span className="text-[11px] font-medium text-ink-mute">
            {places.length} {places.length === 1 ? "place" : "places"}
          </span>
        </div>

        {places.length === 0 ? (
          <div className="mt-4">
            <EmptyResults onReset={reset} />
          </div>
        ) : (
          <div className="mt-3.5 grid grid-cols-2 gap-3">
            {places.map((destination) => (
              <DestinationCard
                key={destination.slug}
                destination={destination}
                className="aspect-[3/3.85]"
              />
            ))}
          </div>
        )}

        <div className="mt-8 flex items-end justify-between">
          <h2 className="text-[18px] font-bold tracking-[-0.03em]">Tours</h2>
          <span className="text-[11px] font-medium text-ink-mute">
            {tourList.length} {tourList.length === 1 ? "departure" : "departures"}
          </span>
        </div>

        <div className="mt-3.5 space-y-2.5">
          {tourList.map((tour) => (
            <TourCard key={tour.id} tour={tour} variant="list" />
          ))}
          {tourList.length === 0 && (
            <p className="rounded-[20px] bg-white p-5 text-[12px] text-ink-mute ring-line">
              No tours match this filter — try another region.
            </p>
          )}
        </div>

        <div className="mt-7 rounded-[24px] bg-ink p-5 text-white">
          <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-white/10">
            <Sparkles size={17} />
          </span>
          <p className="mt-4 text-[15px] font-bold tracking-[-0.02em]">
            Can not decide? Tell us how you travel.
          </p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/55">
            Two minutes, six questions, and a human sends you three trips that fit.
          </p>
          <Link
            to="/profile"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[11.5px] font-semibold text-ink"
          >
            Start the quiz <ArrowUpRight size={14} />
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
  const [region, setRegion] = useState("All");
  const [sort, setSort] = useState("Recommended");

  const places = useMemo(
    () =>
      sortList(
        destinations.filter(
          (destination) =>
            (region === "All" || destination.region === region) &&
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
          (region === "All" || destination?.region === region) &&
          matchesTour(tour, destination, applied)
        );
      }),
    [region, applied]
  );

  const reset = () => {
    setQuery("");
    setApplied("");
    setRegion("All");
    setSort("Recommended");
  };

  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
              — The full list
            </p>
            <h1 className="mt-3 text-[52px] font-bold leading-[0.98] tracking-[-0.05em]">
              Find the trip
              <br />
              that fits.
            </h1>
            <p className="mt-4 max-w-[430px] text-[13.5px] leading-relaxed text-ink-mute">
              Every destination we run, every departure with seats left. Filter by
              region, or search for the place you keep coming back to.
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
              placeholder="Search a city or country"
              aria-label="Search a city or country"
              className="h-full min-w-0 flex-1 bg-transparent text-[13px] font-medium outline-none"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
            >
              Search
            </button>
          </form>
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <FilterChips
            items={["All", ...regions]}
            value={region}
            onChange={setRegion}
          />
          <span className="mx-1 h-6 w-px bg-ink/10" />
          <label className="flex h-10 items-center gap-2 rounded-full border border-black/[0.07] bg-white px-4 text-[11.5px] font-semibold">
            <span className="text-ink-mute">Sort</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="appearance-none bg-transparent pr-1 text-[11.5px] font-semibold outline-none"
            >
              {["Recommended", "Top rated", "Price: low to high"].map((option) => (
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
          <span className="ml-auto text-[11.5px] text-ink-mute">
            {places.length} {places.length === 1 ? "place" : "places"} · {tourList.length}{" "}
            {tourList.length === 1 ? "tour" : "tours"}
          </span>
        </div>

        {places.length === 0 && tourList.length === 0 ? (
          <div className="mt-8 max-w-[560px]">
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
                    — Curated tours
                  </p>
                  <h2 className="mt-3 text-[30px] font-bold tracking-[-0.045em]">
                    Departures you can join this season.
                  </h2>
                </div>
                <span className="text-[11.5px] text-ink-mute">
                  {tourList.length} available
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
