import { useEffect, useState } from "react";
import { Check, CheckCircle2, Minus, Plus, ShieldCheck, Star, X } from "lucide-react";
import SmartImage from "./SmartImage";
import { money } from "../data/travel";

const departures = [
  { id: "jun12", label: "12 Jun", year: "2026", seats: 4 },
  { id: "jun26", label: "26 Jun", year: "2026", seats: 7 },
  { id: "jul10", label: "10 Jul", year: "2026", seats: 2 },
];

export default function BookingSheet({ open, onClose, trip }) {
  const [step, setStep] = useState("form");
  const [departure, setDeparture] = useState(departures[0].id);
  const [guests, setGuests] = useState(2);

  useEffect(() => {
    if (open) setStep("form");
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open || !trip) return null;

  const chosen = departures.find((item) => item.id === departure) || departures[0];
  const total = trip.price * guests;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/45 backdrop-blur-[3px] lg:items-center lg:px-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Book ${trip.title}`}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-[460px] animate-sheet-up overflow-y-auto rounded-t-[32px] bg-white p-6 pb-[max(26px,env(safe-area-inset-bottom))] shadow-float lg:max-h-[88vh] lg:rounded-[30px] lg:p-7"
      >
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-ink/15 lg:hidden" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-ink/[0.05] text-ink-soft transition hover:bg-ink/10"
        >
          <X size={16} />
        </button>

        {step === "done" ? (
          <div className="pt-2 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ink text-white">
              <Check size={26} strokeWidth={2.4} />
            </span>
            <h2 className="mt-5 text-[23px] font-bold tracking-[-0.03em]">You are booked</h2>
            <p className="mx-auto mt-2 max-w-[300px] text-[13px] leading-relaxed text-ink-mute">
              {trip.title} · {chosen.label} {chosen.year} for {guests}{" "}
              {guests === 1 ? "traveller" : "travellers"}. A confirmation with your local guide
              is on its way.
            </p>
            <div className="mt-6 rounded-[20px] bg-shell p-4 text-left">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-ink-mute">Departure</span>
                <span className="font-semibold">
                  {chosen.label} {chosen.year}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[12.5px]">
                <span className="text-ink-mute">Travellers</span>
                <span className="font-semibold">{guests}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3 text-[13px]">
                <span className="text-ink-mute">Total paid</span>
                <span className="font-bold">{money(total)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 flex h-[52px] w-full items-center justify-center rounded-full bg-ink text-[13.5px] font-semibold text-white transition hover:bg-ink-soft"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 pr-10">
              <SmartImage
                src={trip.image}
                alt={trip.title}
                className="h-[62px] w-[62px] shrink-0 rounded-[16px]"
              />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.15em] text-ink-mute">
                  Booking
                </p>
                <h2 className="truncate text-[17px] font-bold tracking-[-0.02em]">
                  {trip.title}
                </h2>
                <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-ink-mute">
                  {trip.city} · {trip.days} days
                  <span className="ml-1 inline-flex items-center gap-0.5 font-semibold text-ink-soft">
                    <Star size={10} className="fill-ink text-ink" /> {trip.rating}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[12px] font-semibold text-ink-soft">Choose a departure</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {departures.map((item) => {
                  const active = item.id === departure;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDeparture(item.id)}
                      className={`rounded-[16px] border px-2 py-3 text-center transition ${
                        active
                          ? "border-ink bg-ink text-white"
                          : "border-ink/10 bg-white text-ink hover:border-ink/25"
                      }`}
                    >
                      <span className="block text-[13px] font-bold">{item.label}</span>
                      <span
                        className={`mt-0.5 block text-[10px] ${
                          active ? "text-white/60" : "text-ink-mute"
                        }`}
                      >
                        {item.seats} seats left
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-[18px] border border-ink/[0.08] px-4 py-3">
              <div>
                <p className="text-[12.5px] font-semibold">Travellers</p>
                <p className="text-[10.5px] text-ink-mute">Ages 12 and up</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Remove traveller"
                  onClick={() => setGuests((value) => Math.max(1, value - 1))}
                  className="grid h-9 w-9 place-items-center rounded-full border border-ink/10 text-ink transition hover:bg-shell disabled:opacity-30"
                  disabled={guests <= 1}
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center text-[14px] font-bold">{guests}</span>
                <button
                  type="button"
                  aria-label="Add traveller"
                  onClick={() => setGuests((value) => Math.min(8, value + 1))}
                  className="grid h-9 w-9 place-items-center rounded-full border border-ink/10 text-ink transition hover:bg-shell disabled:opacity-30"
                  disabled={guests >= 8}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between">
              <div>
                <p className="text-[11px] text-ink-mute">
                  {money(trip.price)} × {guests} travellers
                </p>
                <p className="text-[10.5px] text-ink-mute">Taxes and transfers included</p>
              </div>
              <p className="text-[22px] font-extrabold tracking-[-0.03em]">{money(total)}</p>
            </div>

            <button
              type="button"
              onClick={() => setStep("done")}
              className="mt-5 flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[13.5px] font-semibold text-white transition hover:bg-ink-soft"
            >
              Confirm booking
              <CheckCircle2 size={17} />
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[10.5px] text-ink-mute">
              <ShieldCheck size={13} /> Free cancellation up to 7 days before departure
            </p>
          </>
        )}
      </div>
    </div>
  );
}
