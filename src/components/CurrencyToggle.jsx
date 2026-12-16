import { CURRENCIES, useCurrency } from "../lib/currency";

/** Narx valyutasi: USD ↔ UZS. Tanlov localStorage’da saqlanadi. */
export default function CurrencyToggle({ className = "", tone = "light" }) {
  const [currency, setCurrency] = useCurrency();

  return (
    <div
      role="group"
      aria-label="Narx valyutasi"
      className={`inline-flex h-9 items-center rounded-full p-0.5 ${
        tone === "dark" ? "bg-white/10" : "border border-black/[0.07] bg-white"
      } ${className}`}
    >
      {CURRENCIES.map((item) => {
        const active = item.code === currency;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setCurrency(item.code)}
            aria-pressed={active}
            className={`h-full rounded-full px-2.5 text-[10.5px] font-bold tabular-nums transition ${
              active
                ? tone === "dark"
                  ? "bg-white text-ink"
                  : "bg-ink text-white"
                : tone === "dark"
                  ? "text-white/55 hover:text-white"
                  : "text-ink-mute hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
