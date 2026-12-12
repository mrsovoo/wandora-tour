import { useMemo, useState } from "react";
import { BadgeCheck, MessageSquare, Send, Star } from "lucide-react";
import { useApp } from "../store/AppContext";

const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function initials(name) {
  return (
    String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?"
  );
}

function Stars({ value, size = 12 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} yulduz`}>
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          size={size}
          className={
            index <= Math.round(value) ? "fill-star text-star" : "fill-ink/10 text-ink/10"
          }
        />
      ))}
    </span>
  );
}

export default function ReviewsSection({ destination }) {
  const { reviews, addReview, user } = useApp();
  const list = useMemo(
    () =>
      reviews
        .filter((review) => review.slug === destination.slug)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [reviews, destination.slug]
  );
  const average = list.length
    ? list.reduce((sum, review) => sum + review.rating, 0) / list.length
    : 0;
  const [showAll, setShowAll] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState(user?.name || "");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const visible = showAll ? list : list.slice(0, 3);

  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Ismingizni yozing.");
      return;
    }
    if (text.trim().length < 10) {
      setError("Izoh kamida 10 ta belgidan iborat bo‘lsin.");
      return;
    }
    addReview({ slug: destination.slug, name, rating, text });
    setText("");
    setError("");
    setSent(true);
    setShowAll(true);
  };

  return (
    <section className="mt-14 scroll-mt-28" id="izohlar">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
            — Izohlar
          </p>
          <h2 className="mt-3 text-[26px] font-bold leading-tight tracking-[-0.04em] lg:text-[32px]">
            {destination.city} haqida sayohatchilar fikri.
          </h2>
        </div>
        <div className="flex items-center gap-2.5 rounded-[18px] border border-black/[0.06] bg-white px-4 py-2.5">
          <span className="text-[24px] font-extrabold leading-none tracking-[-0.04em]">
            {list.length ? average.toFixed(1) : "—"}
          </span>
          <div>
            <Stars value={average} size={11} />
            <p className="mt-0.5 text-[9.5px] text-ink-mute">{list.length} izoh</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        <div className="order-2 space-y-3 lg:order-1">
          {list.length === 0 && (
            <div className="rounded-[22px] border border-dashed border-black/10 bg-white px-5 py-8 text-center">
              <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand">
                <MessageSquare size={17} />
              </span>
              <p className="mt-3 text-[13px] font-bold">Birinchi izohni siz qoldiring</p>
              <p className="mx-auto mt-1 max-w-[300px] text-[11px] leading-relaxed text-ink-mute">
                Bu yo‘nalishga borgan bo‘lsangiz, nima yoqqanini yozib qoldiring —
                keyingi sayohatchiga yordam bo‘ladi.
              </p>
            </div>
          )}

          {visible.map((review) => (
            <article
              key={review.id}
              className="rounded-[20px] border border-black/[0.05] bg-white p-4"
            >
              <div className="flex items-start gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-shell text-[11px] font-bold text-ink-soft">
                  {initials(review.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[12px] font-bold">
                    {review.name}
                    <BadgeCheck size={12} className="shrink-0 text-brand" />
                  </p>
                  <p className="mt-0.5 text-[9.5px] text-ink-mute">
                    {formatDate(review.createdAt)}
                    {review.trip ? ` · ${review.trip}` : ""}
                  </p>
                </div>
                <Stars value={review.rating} size={11} />
              </div>
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-soft">
                {review.text}
              </p>
            </article>
          ))}

          {list.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="h-10 rounded-full px-4 text-[11px] font-semibold text-ink-soft underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
            >
              {showAll ? "Kamroq ko‘rsatish" : `Barcha ${list.length} izohni ko‘rish`}
            </button>
          )}
        </div>

        <form
          onSubmit={submit}
          className="order-1 rounded-[24px] border border-black/[0.06] bg-white p-5 lg:order-2 lg:sticky lg:top-[102px]"
        >
          <p className="text-[13px] font-bold tracking-[-0.02em]">Izoh qoldiring</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-mute">
            Saytdagi ismingiz bilan chiqadi. Hisob shart emas.
          </p>

          <div className="mt-3.5 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`${value} yulduz`}
                aria-pressed={rating === value}
                className="rounded-full p-0.5 transition hover:scale-110"
              >
                <Star
                  size={22}
                  className={
                    value <= rating ? "fill-star text-star" : "fill-ink/10 text-ink/10"
                  }
                />
              </button>
            ))}
            <span className="ml-1 text-[10px] font-semibold text-ink-mute">{rating}/5</span>
          </div>

          <label className="mt-3 block">
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Ism
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ismingiz"
              className="mt-1 h-10 w-full rounded-[12px] border border-ink/10 bg-shell/40 px-3 text-[12px] font-medium outline-none transition focus:border-brand/50 focus:bg-white"
            />
          </label>

          <label className="mt-2.5 block">
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Izoh
            </span>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              placeholder="Nima yoqdi? Nimani hisobga olish kerak?"
              className="mt-1 w-full resize-none rounded-[12px] border border-ink/10 bg-shell/40 px-3 py-2 text-[12px] leading-relaxed outline-none transition focus:border-brand/50 focus:bg-white"
            />
          </label>

          {error && <p className="mt-2 text-[10.5px] font-medium text-red-500">{error}</p>}
          {sent && !error && (
            <p className="mt-2 text-[10.5px] font-medium text-emerald-600">
              Rahmat! Izohingiz saytda chiqdi.
            </p>
          )}

          <button
            type="submit"
            className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-ink text-[11.5px] font-semibold text-white transition hover:bg-ink-soft"
          >
            <Send size={13} /> Izohni yuborish
          </button>
        </form>
      </div>
    </section>
  );
}
