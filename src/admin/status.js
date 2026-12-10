export const STATUS = {
  new: {
    label: "Yangi",
    short: "Yangi",
    dot: "bg-amber-500",
    chip: "bg-amber-50 text-amber-700 ring-amber-200/70",
  },
  contacted: {
    label: "Aloqada",
    short: "Aloqada",
    dot: "bg-brand",
    chip: "bg-brand-50 text-brand-700 ring-brand-200/70",
  },
  confirmed: {
    label: "Tasdiqlangan",
    short: "Tasdiq",
    dot: "bg-emerald-500",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  },
  cancelled: {
    label: "Bekor qilingan",
    short: "Bekor",
    dot: "bg-ink-mute",
    chip: "bg-black/[0.05] text-ink-mute ring-black/10",
  },
};

export const STATUS_ORDER = ["new", "contacted", "confirmed", "cancelled"];

export function formatWhen(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;
  return `${day}.${month}.${date.getFullYear()} · ${time}`;
}

export function normalize(value) {
  return String(value || "").toLowerCase();
}
