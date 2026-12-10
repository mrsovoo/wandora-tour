import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { destinations, regions } from "../data/travel";

const sortOptions = ["Recommended", "Top rated", "Price: low to high"];

export default function FiltersSheet({ open, onClose, region, sort, onApply }) {
  const [draftRegion, setDraftRegion] = useState(region);
  const [draftSort, setDraftSort] = useState(sort);

  useEffect(() => {
    if (!open) return undefined;
    setDraftRegion(region);
    setDraftSort(sort);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, region, sort]);

  if (!open) return null;

  const resultCount = destinations.filter(
    (destination) => draftRegion === "All" || destination.region === draftRegion
  ).length;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end justify-center bg-ink/40 backdrop-blur-[2px] lg:hidden"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filter destinations"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[480px] animate-sheet-up rounded-t-[30px] bg-white p-6 pb-[max(28px,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-ink/15" />
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold tracking-[-0.03em]">Filters</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="grid h-9 w-9 place-items-center rounded-full bg-shell text-ink-soft"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-mute">
          Region
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {["All", ...regions].map((item) => {
            const active = item === draftRegion;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setDraftRegion(item)}
                className={`h-10 rounded-full px-4 text-[12.5px] font-semibold transition ${
                  active
                    ? "bg-ink text-white"
                    : "border border-black/[0.07] bg-white text-ink-soft"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-mute">
          Sort by
        </p>
        <div className="mt-2">
          {sortOptions.map((option) => {
            const active = option === draftSort;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setDraftSort(option)}
                className="flex w-full items-center justify-between border-b border-ink/[0.06] py-3.5 text-left text-[13px] font-semibold text-ink last:border-b-0"
              >
                {option}
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full border transition ${
                    active ? "border-ink bg-ink text-white" : "border-ink/20 text-transparent"
                  }`}
                >
                  <Check size={12} strokeWidth={3} />
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            onApply(draftRegion, draftSort);
            onClose();
          }}
          className="mt-6 h-[54px] w-full rounded-full bg-ink text-[13.5px] font-semibold text-white"
        >
          Show {resultCount} places
        </button>
      </div>
    </div>
  );
}
