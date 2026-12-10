import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import SmartImage from "../components/SmartImage";
import { formatPhone, useApp } from "../store/AppContext";
import { money } from "../data/travel";
import { formatWhen, normalize, STATUS, STATUS_ORDER } from "./status";

function StatusChip({ status }) {
  const meta = STATUS[status] || STATUS.new;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ${meta.chip}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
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

function Detail({ app, onClose, onStatus, onNote, onDelete }) {
  const [note, setNote] = useState(app.adminNote || "");
  const [saved, setSaved] = useState(false);
  const phone = `+998${app.phone}`;

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-ink/40 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-[470px] flex-col bg-paper shadow-float"
      >
        <header className="flex items-start justify-between gap-3 border-b border-black/[0.06] px-5 pb-4 pt-[max(18px,env(safe-area-inset-top))]">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-mute">
              Ariza
            </p>
            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-[18px] font-bold tracking-[-0.03em]">{app.id}</h2>
              <StatusChip status={app.status} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink-soft ring-1 ring-black/5"
          >
            <X size={16} />
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <section className="rounded-[20px] border border-black/[0.05] bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-[13px] font-bold text-brand-700">
                {initials(app.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-bold">{app.name}</p>
                <p className="text-[10.5px] text-ink-mute">Ariza egasi</p>
              </div>
            </div>

            <div className="mt-3.5 space-y-1.5 border-t border-dashed border-black/10 pt-3.5">
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-2 text-[12px] font-medium transition hover:text-brand"
              >
                <Phone size={13} className="text-ink-mute" /> {formatPhone(app.phone)}
              </a>
              <a
                href={`mailto:${app.email}`}
                className="flex items-center gap-2 break-all text-[12px] font-medium transition hover:text-brand"
              >
                <Mail size={13} className="shrink-0 text-ink-mute" /> {app.email}
              </a>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <a
                href={`tel:${phone}`}
                className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-brand text-[11.5px] font-semibold text-white transition hover:bg-brand-700"
              >
                <Phone size={13} /> Qo‘ng‘iroq
              </a>
              <a
                href={`https://t.me/${phone}`}
                target="_blank"
                rel="noreferrer"
                className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white text-[11.5px] font-semibold transition hover:border-brand/40"
              >
                <MessageCircle size={13} /> Telegram
              </a>
            </div>
          </section>

          <section className="overflow-hidden rounded-[20px] border border-black/[0.05] bg-white">
            <div className="flex items-center gap-3 p-4">
              <SmartImage
                src={app.image}
                alt={app.tripTitle}
                className="h-[54px] w-[54px] shrink-0 rounded-[13px]"
              />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-bold">{app.tripTitle}</p>
                <p className="mt-0.5 text-[10.5px] text-ink-mute">
                  {app.destination} · {app.days} kun
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-px border-t border-black/[0.06] bg-black/[0.04] text-[11.5px]">
              {[
                ["Jo‘nash", app.date],
                ["Sayohatchilar", `${app.guests} kishi`],
                ["Summa", money(app.total)],
                ["Yuborilgan", formatWhen(app.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className="bg-white px-4 py-2.5">
                  <dt className="text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">{label}</dt>
                  <dd className="mt-0.5 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {app.note && (
            <section className="rounded-[20px] border border-black/[0.05] bg-white p-4">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-mute">
                Mijoz izohi
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{app.note}</p>
            </section>
          )}

          <section className="rounded-[20px] border border-black/[0.05] bg-white p-4">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-mute">
              Admin izohi
            </p>
            <textarea
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                setSaved(false);
              }}
              rows={3}
              placeholder="Masalan: 14:20 da qo‘ng‘iroq qildim, 2 kishi, oldindan to‘lovga rozi."
              className="mt-2 w-full resize-none rounded-[13px] border border-black/[0.08] px-3 py-2.5 text-[12px] leading-relaxed outline-none transition focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10px] font-semibold text-emerald-600">
                {saved ? "Saqlandi" : ""}
              </span>
              <button
                type="button"
                onClick={() => {
                  onNote(app.id, note);
                  setSaved(true);
                }}
                className="rounded-full bg-ink px-3.5 py-1.5 text-[10.5px] font-semibold text-white"
              >
                Izohni saqlash
              </button>
            </div>
          </section>

          <section className="rounded-[20px] border border-black/[0.05] bg-white p-4 text-[10.5px] text-ink-mute">
            <div className="flex items-center justify-between">
              <span>Yaratilgan</span>
              <span className="font-semibold text-ink-soft">{formatWhen(app.createdAt)}</span>
            </div>
            {app.statusUpdatedAt && (
              <div className="mt-1.5 flex items-center justify-between">
                <span>Oxirgi holat</span>
                <span className="font-semibold text-ink-soft">{formatWhen(app.statusUpdatedAt)}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`${app.id} arizasini o‘chirishni tasdiqlaysizmi?`)) {
                  onDelete(app.id);
                  onClose();
                }
              }}
              className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-red-500 transition hover:text-red-600"
            >
              <Trash2 size={12} /> Arizani o‘chirish
            </button>
          </section>
        </div>

        <footer className="border-t border-black/[0.06] bg-white/90 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <div className="grid grid-cols-2 gap-2">
            {app.status !== "contacted" && app.status !== "confirmed" && (
              <button
                type="button"
                onClick={() => onStatus(app.id, "contacted")}
                className="h-11 rounded-full border border-brand/30 bg-brand-50 text-[11.5px] font-bold text-brand-800 transition hover:border-brand/60"
              >
                Aloqaga chiqdim
              </button>
            )}
            {app.status !== "confirmed" && (
              <button
                type="button"
                onClick={() => onStatus(app.id, "confirmed")}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-full bg-emerald-600 text-[11.5px] font-bold text-white transition hover:bg-emerald-700 ${
                  app.status === "contacted" ? "col-span-2" : ""
                }`}
              >
                <Check size={14} /> Tasdiqlash
              </button>
            )}
            {app.status !== "cancelled" && (
              <button
                type="button"
                onClick={() => onStatus(app.id, "cancelled")}
                className="col-span-2 h-11 rounded-full border border-black/10 text-[11.5px] font-semibold text-ink-soft transition hover:bg-shell"
              >
                Bekor qilish
              </button>
            )}
            {app.status === "confirmed" && (
              <div className="col-span-2 flex items-center justify-center gap-1.5 rounded-full bg-emerald-50 py-3 text-[11px] font-bold text-emerald-700">
                <Check size={13} /> Ariza tasdiqlangan
              </div>
            )}
          </div>
        </footer>
      </aside>
    </div>
  );
}

export default function Applications() {
  const { applications, updateApplication, deleteApplication } = useApp();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const counts = useMemo(() => {
    const base = { all: applications.length };
    STATUS_ORDER.forEach((status) => {
      base[status] = applications.filter((item) => item.status === status).length;
    });
    return base;
  }, [applications]);

  const filtered = useMemo(() => {
    const term = normalize(query).trim();
    return applications.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      if (!term) return true;
      return [item.id, item.name, item.phone, item.email, item.tripTitle, item.destination]
        .map(normalize)
        .some((value) => value.includes(term));
    });
  }, [applications, filter, query]);

  const selectedApp = selected
    ? applications.find((item) => item.id === selected) || null
    : null;

  function setStatus(id, status) {
    updateApplication(id, { status, statusUpdatedAt: new Date().toISOString() });
  }

  function exportCsv() {
    const rows = [
      ["Ariza", "Ism", "Telefon", "Email", "Tur", "Sana", "Kishi", "Summa", "Holat"],
      ...filtered.map((item) => [
        item.id,
        item.name,
        `+998${item.phone}`,
        item.email,
        item.tripTitle,
        item.date,
        item.guests,
        item.total,
        STATUS[item.status]?.label || item.status,
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "wandora-arizalar.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">
            — Murojaatlar
          </p>
          <h1 className="mt-1 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">Arizalar</h1>
          <p className="mt-1 text-[11.5px] text-ink-mute">
            {counts.new} ta yangi · {counts.confirmed} ta tasdiqlangan
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!filtered.length}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 text-[10.5px] font-semibold transition hover:border-brand/40 disabled:opacity-40"
        >
          <Download size={12} /> CSV
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5 pb-1 [scrollbar-width:none] sm:flex-nowrap sm:overflow-x-auto sm:pb-0">
          {[
            ["all", "Barchasi", "Barchasi"],
            ...STATUS_ORDER.map((status) => [status, STATUS[status].label, STATUS[status].short]),
          ].map(
            ([key, label, short]) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10.5px] font-semibold transition sm:px-3 ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-black/10 bg-white text-ink-soft hover:border-ink/30"
                  }`}
                >
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{label}</span>
                  <span
                    className={`rounded-full px-1.5 text-[9.5px] ${
                      active ? "bg-white/20" : "bg-black/[0.06] text-ink-mute"
                    }`}
                  >
                    {counts[key] || 0}
                  </span>
                </button>
              );
            }
          )}
        </div>

        <label className="flex h-9 items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 sm:ml-auto sm:w-[240px]">
          <Search size={13} className="shrink-0 text-ink-mute" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ism, telefon yoki ariza №"
            className="h-full w-full bg-transparent text-[11.5px] font-medium outline-none placeholder:text-ink-mute/70"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Tozalash">
              <X size={12} className="text-ink-mute" />
            </button>
          )}
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-[24px] border border-dashed border-black/10 bg-white px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-shell text-ink-mute">
            <UserRound size={20} />
          </span>
          <p className="mt-3 text-[14px] font-bold">
            {applications.length ? "Bu filtrda ariza yo‘q" : "Hozircha ariza yo‘q"}
          </p>
          <p className="mx-auto mt-1 max-w-[300px] text-[11.5px] leading-relaxed text-ink-mute">
            Saytdagi tur sahifasida “Arizani yuborish” bosilganda ariza shu yerda paydo bo‘ladi.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-4 hidden overflow-hidden rounded-[22px] border border-black/[0.06] bg-white lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-black/[0.06] bg-shell/60 text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
                  <th className="px-4 py-3 font-bold">Ariza</th>
                  <th className="px-3 py-3 font-bold">Mijoz</th>
                  <th className="px-3 py-3 font-bold">Tur</th>
                  <th className="px-3 py-3 font-bold">Kishi</th>
                  <th className="px-3 py-3 font-bold">Summa</th>
                  <th className="px-3 py-3 font-bold">Holat</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelected(item.id)}
                    className="cursor-pointer border-b border-black/[0.04] text-[11.5px] transition last:border-0 hover:bg-brand-50/40"
                  >
                    <td className="px-4 py-3">
                      <p className="font-bold">{item.id}</p>
                      <p className="text-[10px] text-ink-mute">{formatWhen(item.createdAt)}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-[10px] text-ink-mute">{formatPhone(item.phone)}</p>
                    </td>
                    <td className="max-w-[190px] px-3 py-3">
                      <p className="truncate font-medium">{item.tripTitle}</p>
                      <p className="text-[10px] text-ink-mute">
                        {item.date} · {item.guests} kishi
                      </p>
                    </td>
                    <td className="px-3 py-3 text-ink-soft">{item.guests}</td>
                    <td className="px-3 py-3 font-semibold">{money(item.total)}</td>
                    <td className="px-3 py-3">
                      <StatusChip status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-shell text-ink-soft">
                        <ChevronDown size={13} className="-rotate-90" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="mt-4 space-y-2.5 lg:hidden">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item.id)}
                className="w-full rounded-[20px] border border-black/[0.06] bg-white p-3.5 text-left shadow-sm transition active:scale-[0.995]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700">
                      {initials(item.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-bold">{item.name}</p>
                      <p className="text-[10px] text-ink-mute">
                        {item.id} · {formatPhone(item.phone)}
                      </p>
                    </div>
                  </div>
                  <StatusChip status={item.status} />
                </div>
                <div className="mt-3 flex items-end justify-between gap-2 border-t border-dashed border-black/10 pt-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold text-ink-soft">{item.tripTitle}</p>
                    <p className="text-[10px] text-ink-mute">
                      {item.date} · {item.guests} kishi
                    </p>
                  </div>
                  <span className="shrink-0 text-[12.5px] font-bold">{money(item.total)}</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="mt-4 flex items-center gap-1.5 px-1 text-[10px] text-ink-mute">
        <ArrowUpRight size={11} /> Qatorni bosing — to‘liq ma’lumot va amallar ochiladi
      </div>

      {selectedApp && (
        <Detail
          app={selectedApp}
          onClose={() => setSelected(null)}
          onStatus={setStatus}
          onNote={(id, note) => updateApplication(id, { adminNote: note })}
          onDelete={deleteApplication}
        />
      )}
    </div>
  );
}
