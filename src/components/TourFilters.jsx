import { SlidersHorizontal, X } from "lucide-react";
import { useMoney } from "../lib/currency";

export const durationBuckets = [
  { id: "any", label: "Har qanday" },
  { id: "short", label: "1–5 kun" },
  { id: "mid", label: "6–7 kun" },
  { id: "long", label: "8+ kun" },
];

export function matchesDuration(days, bucket) {
  if (bucket === "short") return days <= 5;
  if (bucket === "mid") return days === 6 || days === 7;
  if (bucket === "long") return days >= 8;
  return true;
}

/**
 * Safar filtrlari: tur (plyaj/madaniy/tog‘/shahar), davomiylik va narx chegarasi.
 * Mobil va desktopda bir xil ishlaydi.
 */
export default function TourFilters({
  types = [],
  onTypes,
  duration = "any",
  onDuration,
  maxPrice,
  onMaxPrice,
  priceCeiling,
  activeCount = 0,
  onReset,
  compact = false,
}) {
  const money = useMoney();
  const toggleType = (type) => {
    onTypes(types.includes(type) ? types.filter((item) => item !== type) : [...types, type]);
  };

  return (
    <div
      className={`flex items-center gap-2 ${
        compact
          ? "flex-nowrap"
          : "flex-wrap rounded-[22px] border border-black/[0.06] bg-white/70 p-2"
      }`}
    >
      {tourTypes.map((type) => {
        const active = types.includes(type);
        return (
          <button
            key={type}
            type="button"
            onClick={() => toggleType(type)}
            aria-pressed={active}
            className={`h-9 shrink-0 rounded-full px-3.5 text-[11px] font-semibold transition ${
              active
                ? "bg-ink text-white"
                : "border border-black/[0.07] bg-white text-ink-mute hover:text-ink"
            }`}
          >
            {type}
          </button>
        );
      })}

      <span className="mx-0.5 h-6 w-px bg-ink/10" />

      <label className="flex h-9 items-center gap-1.5 rounded-full border border-black/[0.07] bg-white px-3 text-[11px] font-semibold">
        <span className="text-ink-mute">Davomiylik</span>
        <select
          value={duration}
          onChange={(event) => onDuration(event.target.value)}
          className="appearance-none bg-transparent pr-1 text-[11px] font-semibold outline-none"
          aria-label="Davomiylik bo‘yicha filtr"
        >
          {durationBuckets.map((bucket) => (
            <option key={bucket.id} value={bucket.id}>
              {bucket.label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex h-9 items-center gap-2 rounded-full border border-black/[0.07] bg-white px-3 text-[11px] font-semibold">
        <SlidersHorizontal size={12} className="text-ink-mute" />
        <span className="tabular-nums">{money(maxPrice)} gacha</span>
        <input
          type="range"
          min={priceCeiling.min}
          max={priceCeiling.max}
          step={10}
          value={maxPrice}
          onChange={(event) => onMaxPrice(Number(event.target.value))}
          aria-label="Eng yuqori narx"
          className="h-1 w-[86px] cursor-pointer accent-ink sm:w-[120px]"
        />
      </label>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-9 items-center gap-1 rounded-full bg-ink px-3 text-[11px] font-semibold text-white"
        >
          <X size={12} /> Tozalash ({activeCount})
        </button>
      )}
    </div>
  );
}

export const tourTypes = ["Plyaj", "Madaniy", "Tog‘", "Shahar"];
