import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Inbox,
  Loader2,
  PhoneCall,
  RefreshCw,
  Sparkles,
  Ticket,
} from "lucide-react";
import { useApp } from "../store/AppContext";
import { fetchLeads, fetchOffers } from "../lib/reelsApi";

const weekdays = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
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

const STATUS = {
  new: { label: "Yangi", dot: "bg-amber-400" },
  contacted: { label: "Aloqada", dot: "bg-brand" },
  won: { label: "Sotildi", dot: "bg-emerald-500" },
  lost: { label: "Yo‘qotildi", dot: "bg-ink/25" },
};
const STATUS_ORDER = ["new", "contacted", "won", "lost"];

function Stat({ icon: Icon, label, value, hint, tone = "brand", onClick }) {
  const tones = {
    brand: "bg-brand-50 text-brand-700",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    ink: "bg-ink/[0.06] text-ink-soft",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-[20px] border border-black/[0.05] bg-white p-4 text-left shadow-sm transition hover:border-brand/30"
    >
      <div className="flex items-center justify-between">
        <span className={`grid h-8 w-8 place-items-center rounded-full ${tones[tone]}`}>
          <Icon size={14} />
        </span>
      </div>
      <p className="mt-2.5 text-[22px] font-bold leading-none tracking-[-0.04em]">{value}</p>
      <p className="mt-1 text-[10.5px] font-semibold text-ink-soft">{label}</p>
      <p className="mt-0.5 text-[9.5px] text-ink-mute">{hint}</p>
    </button>
  );
}

function when(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  return sameDay
    ? date.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("uz-UZ", { day: "2-digit", month: "short" });
}

function initials(name) {
  return (
    String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

export default function Dashboard({ onGo }) {
  const { admin } = useApp();
  const now = new Date();
  const [state, setState] = useState({ leads: [], counts: null, offers: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [leadData, offers] = await Promise.all([
        fetchLeads({ limit: 5 }),
        fetchOffers(50).catch(() => []),
      ]);
      setState({
        leads: leadData.leads || [],
        counts: leadData.counts || null,
        offers: Array.isArray(offers) ? offers.length : 0,
      });
      setError("");
    } catch (problem) {
      setError(problem?.message || "Ma’lumotni yuklab bo‘lmadi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = state.counts || {};
  const total = Number(counts.all) || 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">
            <CalendarDays size={11} />
            {now.getDate()}-{months[now.getMonth()]} · {weekdays[now.getDay()]}
          </p>
          <h1 className="mt-1.5 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">
            Salom, {admin?.name || "admin"}
          </h1>
          <p className="mt-1 text-[11.5px] text-ink-mute">
            Lidlar, turlar va mijozlar holati bir joyda.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-ink-soft ring-1 ring-black/[0.06] transition hover:text-ink"
        >
          {loading ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <RefreshCw size={11} />
          )}
          Yangilash
        </button>
      </div>

      {error ? (
        <p className="mt-3 rounded-[14px] bg-amber-50 px-3.5 py-2.5 text-[11px] font-medium text-amber-800">
          {error} — saytga ulanib bo‘lmadi.
        </p>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
        <Stat
          icon={Inbox}
          label="Yangi lidlar"
          value={counts.new ?? 0}
          hint="javob kutilmoqda"
          tone="amber"
          onClick={() => onGo("leads")}
        />
        <Stat
          icon={PhoneCall}
          label="Aloqada"
          value={counts.contacted ?? 0}
          hint="qo‘ng‘iroq qilindi"
          tone="brand"
          onClick={() => onGo("leads")}
        />
        <Stat
          icon={CheckCircle2}
          label="Sotildi"
          value={counts.won ?? 0}
          hint="kelishilgan lidlar"
          tone="emerald"
          onClick={() => onGo("leads")}
        />
        <Stat
          icon={Ticket}
          label="Tur takliflari"
          value={state.offers}
          hint="guruhdan saytga"
          tone="ink"
          onClick={() => onGo("posts")}
        />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        <section className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[13.5px] font-bold tracking-[-0.02em]">So‘nggi lidlar</h2>
              <p className="mt-0.5 text-[10px] text-ink-mute">Sayt va botlardan kelgan murojaatlar</p>
            </div>
            <button
              type="button"
              onClick={() => onGo("leads")}
              className="inline-flex items-center gap-1 rounded-full border border-black/10 px-2.5 py-1 text-[9.5px] font-semibold transition hover:border-brand/40 hover:text-brand"
            >
              Barchasi <ArrowRight size={10} />
            </button>
          </div>

          {loading && !state.leads.length ? (
            <div className="mt-4 grid place-items-center rounded-[16px] border border-dashed border-black/10 py-10">
              <Loader2 size={18} className="animate-spin text-ink-mute" />
            </div>
          ) : state.leads.length === 0 ? (
            <div className="mt-4 rounded-[16px] border border-dashed border-black/10 px-4 py-8 text-center">
              <p className="text-[12px] font-semibold">Hozircha lid yo‘q</p>
              <p className="mx-auto mt-1 max-w-[280px] text-[10.5px] leading-relaxed text-ink-mute">
                Tur sahifasidagi «Arizani yuborish» formasi yoki lid-botlar orqali kelgan kontaktlar
                shu yerda ko‘rinadi.
              </p>
              <button
                type="button"
                onClick={() => onGo("leads")}
                className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-brand px-3 text-[10px] font-semibold text-white"
              >
                Lidlar bo‘limi <ArrowRight size={11} />
              </button>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-black/[0.05]">
              {state.leads.map((lead) => {
                const meta = STATUS[lead.status] || STATUS.new;
                return (
                  <li key={lead.id}>
                    <button
                      type="button"
                      onClick={() => onGo("leads")}
                      className="flex w-full items-center gap-2.5 py-2.5 text-left transition hover:opacity-70"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-shell text-[10px] font-bold text-ink-soft">
                        {initials(lead.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[11.5px] font-semibold">
                            {lead.name || "Ismsiz"}
                          </span>
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-ink-mute">
                          {[lead.interest, lead.phone && `+${lead.phone}`, lead.username && `@${lead.username}`]
                            .filter(Boolean)
                            .join(" · ") || "Kontakt kiritilmagan"}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-[9px] text-ink-mute">
                        {when(lead.createdAt)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-3">
          <section className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm">
            <h2 className="text-[13.5px] font-bold tracking-[-0.02em]">Lidlar holati</h2>
            <div className="mt-3 space-y-2.5">
              {STATUS_ORDER.map((status) => {
                const value = Number(counts[status]) || 0;
                const percent = total ? Math.round((value / total) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="flex items-center gap-1.5 font-semibold text-ink-soft">
                        <span className={`h-1.5 w-1.5 rounded-full ${STATUS[status].dot}`} />
                        {STATUS[status].label}
                      </span>
                      <span className="text-ink-mute">
                        {value} ta{total ? ` · ${percent}%` : ""}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-shell">
                      <div
                        className={`h-full rounded-full ${STATUS[status].dot}`}
                        style={{ width: total && value ? `${Math.max(percent, 4)}%` : "0%" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-[22px] bg-ink p-4 text-white shadow-card">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em]">
              <Sparkles size={10} /> Tezkor
            </span>
            <h2 className="mt-2 text-[14px] font-bold leading-snug">
              Yangi tur — guruhdagi topikka tashlang, saytga o‘zi tushadi.
            </h2>
            <a
              href="/tours"
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[10px] font-bold text-ink"
            >
              Saytdagi turlar <ArrowUpRight size={11} />
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
