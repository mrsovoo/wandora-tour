import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Mail,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Star,
  UserRound,
  X,
} from "lucide-react";
import SmartImage from "./SmartImage";
import { useMoney } from "../lib/currency";
import { submitLead } from "../lib/reelsApi";
import { formatPhone, normalizePhone, phoneComplete, useApp } from "../store/AppContext";

const departures = [
  { id: "jun12", label: "12-iyun", year: "2026", seats: 4 },
  { id: "jun26", label: "26-iyun", year: "2026", seats: 7 },
  { id: "jul10", label: "10-iyul", year: "2026", seats: 2 },
];

const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

const fieldWrap =
  "mt-2 flex h-12 items-center gap-2.5 rounded-[14px] border border-black/[0.08] bg-white px-3.5 transition focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10";
const fieldInput =
  "h-full w-full bg-transparent text-[13px] font-medium text-ink outline-none placeholder:text-ink-mute/70";

export default function BookingSheet({ open, onClose, trip }) {
  const money = useMoney();
  const navigate = useNavigate();
  const { user, createApplication } = useApp();

  const [step, setStep] = useState("form");
  const [departure, setDeparture] = useState(departures[0].id);
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});
  const [application, setApplication] = useState(null);

  useEffect(() => {
    if (!open) return;
    setStep("form");
    setErrors({});
  }, [open]);

  useEffect(() => {
    if (!open || !user) return;
    setName((current) => current || user.name || "");
    setPhone((current) => current || user.phone || "");
    setEmail((current) => current || user.email || "");
  }, [open, user]);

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

  const chosen = useMemo(
    () => departures.find((item) => item.id === departure) || departures[0],
    [departure]
  );

  if (!open || !trip) return null;

  const total = trip.price * guests;

  function submit(event) {
    event.preventDefault();
    const next = {};
    if (name.trim().length < 2) next.name = "Ismingizni kiriting.";
    if (!phoneComplete(phone)) next.phone = "9 xonali telefon raqam kiriting.";
    if (!emailOk(email)) next.email = "To‘g‘ri email kiriting.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const created = createApplication({
      tripTitle: trip.title,
      destination: trip.city,
      slug: trip.slug || "",
      image: trip.image,
      days: trip.days,
      price: trip.price,
      date: `${chosen.label} ${chosen.year}`,
      guests,
      total,
      name: name.trim(),
      phone: normalizePhone(phone),
      email: email.trim().toLowerCase(),
      note: note.trim(),
    });
    setApplication(created);
    setStep("done");

    // Ariza serverdagi «Lidlar» bo‘limiga ham tushadi (admin panelda ko‘rinadi).
    // Xato bo‘lsa foydalanuvchini bezovta qilmaymiz — lokal ariza baribir saqlandi.
    submitLead({
      name: name.trim(),
      phone: normalizePhone(phone),
      source: "sayt",
      interest: `${trip.title}${trip.city ? ` · ${trip.city}` : ""}`,
      message: note.trim() || undefined,
      budget: total ? `$${total}` : undefined,
      meta: {
        date: `${chosen.label} ${chosen.year}`,
        guests,
        days: trip.days,
        price: trip.price,
        slug: trip.slug || "",
      },
    }).catch(() => {});
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/45 backdrop-blur-[3px] lg:items-center lg:px-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${trip.title} uchun ariza`}
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[93vh] w-full max-w-[460px] animate-sheet-up flex-col overflow-hidden rounded-t-[32px] bg-paper shadow-float lg:max-h-[90vh] lg:rounded-[30px]"
      >
        <div className="relative flex h-[46px] shrink-0 items-center px-4 pt-1 lg:px-6">
          <div className="absolute left-1/2 top-2.5 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/15 lg:hidden" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="ml-auto grid h-8 w-8 place-items-center rounded-full bg-white text-ink-soft shadow-sm ring-1 ring-black/5 transition hover:bg-shell"
          >
            <X size={15} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(24px,env(safe-area-inset-bottom))] lg:px-6">
        {step === "done" && application ? (
          <div className="pt-3 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand text-white shadow-[0_18px_36px_-18px_rgba(10,127,224,0.9)]">
              <Check size={27} strokeWidth={2.6} />
            </span>
            <h2 className="mt-5 text-[23px] font-bold tracking-[-0.035em]">Ariza qabul qilindi</h2>
            <p className="mx-auto mt-2 max-w-[310px] text-[12.5px] leading-relaxed text-ink-mute">
              Adminimiz <b className="font-semibold text-ink">24 soat ichida</b>{" "}
              <b className="whitespace-nowrap font-semibold text-ink">
                {formatPhone(application.phone)}
              </b>{" "}
              raqamiga
              qo‘ng‘iroq qilib, joy va to‘lovni tasdiqlaydi.
            </p>

            <div className="mt-5 rounded-[20px] border border-black/[0.05] bg-white p-4 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
                  Ariza raqami
                </span>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800">
                  {application.id}
                </span>
              </div>
              <div className="mt-3.5 flex items-center gap-3 border-t border-dashed border-black/10 pt-3.5">
                <SmartImage
                  src={trip.image}
                  alt={trip.title}
                  className="h-[52px] w-[52px] shrink-0 rounded-[13px]"
                />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold">{trip.title}</p>
                  <p className="mt-0.5 text-[11px] text-ink-mute">
                    {application.date} · {guests} kishi
                  </p>
                </div>
                <span className="ml-auto text-[13px] font-bold">{money(total)}</span>
              </div>
            </div>

            <p className="mt-3 flex items-start gap-1.5 rounded-[14px] bg-brand-50/70 px-3 py-2.5 text-left text-[10.5px] leading-relaxed text-brand-800">
              <ShieldCheck size={14} className="mt-0.5 shrink-0" />
              To‘lov saytda olinmaydi. Ariza admin tasdiqlagach, to‘lov havolasi SMS orqali
              yuboriladi.
            </p>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/profile");
              }}
              className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[13px] font-semibold text-white transition hover:bg-ink-soft"
            >
              Arizalarimni ko‘rish <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 h-10 w-full text-[11.5px] font-semibold text-ink-mute transition hover:text-ink"
            >
              Yopish
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="flex items-center gap-3 pr-10">
              <SmartImage
                src={trip.image}
                alt={trip.title}
                className="h-[58px] w-[58px] shrink-0 rounded-[15px]"
              />
              <div className="min-w-0">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-brand-700">
                  Ariza
                </p>
                <h2 className="truncate text-[16.5px] font-bold tracking-[-0.02em]">{trip.title}</h2>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-mute">
                  {trip.city} · {trip.days} kun
                  <span className="ml-1 inline-flex items-center gap-0.5 font-semibold text-ink-soft">
                    <Star size={10} className="fill-ink text-ink" /> {trip.rating}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[12px] font-semibold text-ink-soft">Jo‘nash sanasi</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {departures.map((item) => {
                  const active = item.id === departure;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDeparture(item.id)}
                      className={`rounded-[15px] border px-2 py-2.5 text-center transition ${
                        active
                          ? "border-brand bg-brand text-white shadow-[0_10px_24px_-16px_rgba(10,127,224,0.9)]"
                          : "border-black/[0.07] bg-white text-ink hover:border-brand/40"
                      }`}
                    >
                      <span className="block text-[12.5px] font-bold">{item.label}</span>
                      <span
                        className={`mt-0.5 block text-[9.5px] ${
                          active ? "text-white/70" : "text-ink-mute"
                        }`}
                      >
                        {item.seats} joy qoldi
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-[16px] border border-black/[0.07] bg-white px-4 py-2.5">
              <div>
                <p className="text-[12px] font-semibold">Sayohatchilar</p>
                <p className="text-[10px] text-ink-mute">12 yoshdan katta</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Sayohatchini kamaytirish"
                  onClick={() => setGuests((value) => Math.max(1, value - 1))}
                  className="grid h-8 w-8 place-items-center rounded-full border border-black/10 transition hover:bg-shell disabled:opacity-30"
                  disabled={guests <= 1}
                >
                  <Minus size={13} />
                </button>
                <span className="w-7 text-center text-[13.5px] font-bold">{guests}</span>
                <button
                  type="button"
                  aria-label="Sayohatchi qo‘shish"
                  onClick={() => setGuests((value) => Math.min(8, value + 1))}
                  className="grid h-8 w-8 place-items-center rounded-full border border-black/10 transition hover:bg-shell disabled:opacity-30"
                  disabled={guests >= 8}
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-[20px] border border-black/[0.05] bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-mute">
                  Aloqa uchun
                </p>
                {user ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[9.5px] font-bold text-brand-800">
                    <CheckCircle2 size={10} /> Hisobdan
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate("/kirish", {
                        state: { from: window.location.pathname },
                      });
                    }}
                    className="text-[10px] font-semibold text-brand hover:underline"
                  >
                    Hisobga kirish
                  </button>
                )}
              </div>

              <label className="mt-3 block">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-mute">
                  <UserRound size={11} /> Ism
                </span>
                <span className={fieldWrap}>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ism Familiya"
                    autoComplete="name"
                    className={fieldInput}
                  />
                </span>
                {errors.name && <span className="mt-1 block text-[10.5px] text-red-500">{errors.name}</span>}
              </label>

              <label className="mt-2.5 block">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-mute">
                  <Phone size={11} /> Telefon
                </span>
                <span className={fieldWrap}>
                  <span className="text-[12px] font-semibold text-ink-mute">+998</span>
                  <input
                    value={formatPhone(phone).replace("+998 ", "")}
                    onChange={(event) => setPhone(normalizePhone(event.target.value))}
                    placeholder="90 123 45 67"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    className={fieldInput}
                  />
                </span>
                {errors.phone && <span className="mt-1 block text-[10.5px] text-red-500">{errors.phone}</span>}
              </label>

              <label className="mt-2.5 block">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-mute">
                  <Mail size={11} /> Email
                </span>
                <span className={fieldWrap}>
                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="siz@misol.uz"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    className={fieldInput}
                  />
                </span>
                {errors.email && <span className="mt-1 block text-[10.5px] text-red-500">{errors.email}</span>}
              </label>

              <label className="mt-2.5 block">
                <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-mute">
                  Izoh <span className="normal-case tracking-normal">(majburiy emas)</span>
                </span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={2}
                  placeholder="Masalan: bolalar bilan, alohida xona kerak"
                  className="mt-2 w-full resize-none rounded-[14px] border border-black/[0.08] bg-white px-3.5 py-2.5 text-[12.5px] font-medium outline-none transition placeholder:text-ink-mute/70 focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
                />
              </label>
            </div>

            <div className="sticky bottom-0 z-10 -mx-5 mt-3 border-t border-black/[0.06] bg-paper/95 px-5 pb-1 pt-3 backdrop-blur lg:-mx-6 lg:px-6">
              <div className="flex items-end justify-between px-1">
                <div>
                  <p className="text-[11px] text-ink-mute">
                    {money(trip.price)} × {guests} kishi
                  </p>
                  <p className="text-[10px] text-ink-mute">To‘lov faqat tasdiqlangandan keyin</p>
                </div>
                <p className="text-[21px] font-extrabold tracking-[-0.03em]">{money(total)}</p>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-1 rounded-[12px] bg-shell px-3 py-2 text-[10.5px] text-ink-soft">
                <span>
                  Depozit 20% — <b>{money(Math.round(total * 0.2))}</b>
                </span>
                <span className="text-ink-mute">Qolgani safardan 14 kun oldin</span>
              </div>

              <button
                type="submit"
                className="mt-2.5 flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[13px] font-semibold text-white shadow-[0_16px_30px_-16px_rgba(10,127,224,0.9)] transition hover:bg-brand-700"
              >
                Arizani yuborish <ArrowRight size={16} />
              </button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[10px] leading-relaxed text-ink-mute">
                <ShieldCheck size={12} className="shrink-0" /> Admin qo‘ng‘iroq qilib tasdiqlaydi —
                majburiyat yo‘q
              </p>
            </div>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}
