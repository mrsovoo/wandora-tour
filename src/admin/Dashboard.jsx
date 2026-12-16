import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Inbox,
  PhoneCall,
  Sparkles,
  Users,
} from "lucide-react";
import { formatPhone, useApp } from "../store/AppContext";
import { fetchLeads } from "../lib/reelsApi";
import { money } from "../data/travel";
import { formatWhen, STATUS, STATUS_ORDER } from "./status";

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

function Stat({ icon: Icon, label, value, hint, tone = "brand" }) {
  const tones = {
    brand: "bg-brand-50 text-brand-700",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    ink: "bg-ink/[0.06] text-ink-soft",
  };
  return (
    <div className="rounded-[20px] border border-black/[0.05] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className={`grid h-8 w-8 place-items-center rounded-full ${tones[tone]}`}>
          <Icon size={15} />
        </span>
        <ArrowUpRight size={13} className="text-ink-mute/60" />
      </div>
      <p className="mt-3 text-[24px] font-extrabold leading-none tracking-[-0.04em]">{value}</p>
      <p className="mt-1.5 text-[11px] font-semibold text-ink-soft">{label}</p>
      <p className="mt-0.5 text-[9.5px] text-ink-mute">{hint}</p>
    </div>
  );
}

export default function Dashboard({ onGo }) {
  const { applications, users } = useApp();
  const now = new Date();
  const [leads, setLeads] = useState(null);

  // Serverdan lidlar soni (botlar + sayt). Kalit bo‘lmasa — 0 ko‘rinadi.
  useEffect(() => {
    let alive = true;
    fetchLeads({ limit: 1 })
      .then((data) => {
        if (alive) setLeads(data.counts || null);
      })
      .catch(() => {
        if (alive) setLeads(null);
      });
    return () => {
      alive = false;
    };
  }, []);

  const counts = Object.fromEntries(
    STATUS_ORDER.map((status) => [
      status,
      applications.filter((item) => item.status === status).length,
    ])
  );
  const confirmedRevenue = applications
    .filter((item) => item.status === "confirmed")
    .reduce((sum, item) => sum + item.total, 0);
  const recent = applications.slice(0, 5);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">
            <CalendarDays size={11} />
            {now.getDate()}-{months[now.getMonth()]} · {weekdays[now.getDay()]}
          </p>
          <h1 className="mt-1.5 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">
            Salom, admin
          </h1>
          <p className="mt-1 text-[11.5px] text-ink-mute">
            Bugungi arizalar va mijozlar holati bir joyda.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-ink-soft ring-1 ring-black/[0.06]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Demo ma’lumotlar
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-5 lg:gap-3">
        <Stat
          icon={ClipboardList}
          label="Yangi arizalar"
          value={counts.new}
          hint="javob kutilmoqda"
          tone="amber"
        />
        <Stat
          icon={PhoneCall}
          label="Aloqada"
          value={counts.contacted}
          hint="qo‘ng‘iroq qilindi"
          tone="brand"
        />
        <Stat
          icon={CheckCircle2}
          label="Tasdiqlangan"
          value={counts.confirmed}
          hint={money(confirmedRevenue)}
          tone="emerald"
        />
        <Stat
          icon={Inbox}
          label="Yangi lidlar"
          value={leads?.new ?? 0}
          hint={`jami ${leads?.all ?? 0}`}
          tone="brand"
        />
        <Stat
          icon={Users}
          label="Ro‘yxatdan o‘tgan"
          value={users.length}
          hint="tasdiqlangan raqamlar"
          tone="ink"
        />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        <section className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[13.5px] font-bold tracking-[-0.02em]">So‘nggi arizalar</h2>
              <p className="mt-0.5 text-[10px] text-ink-mute">Eng yangi murojaatlar</p>
            </div>
            <button
              type="button"
              onClick={() => onGo("applications")}
              className="inline-flex items-center gap-1 rounded-full border border-black/10 px-2.5 py-1 text-[9.5px] font-semibold transition hover:border-brand/40 hover:text-brand"
            >
              Barchasi <ArrowRight size={10} />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="mt-4 rounded-[16px] border border-dashed border-black/10 px-4 py-8 text-center">
              <p className="text-[12px] font-semibold">Hozircha ariza yo‘q</p>
              <p className="mx-auto mt-1 max-w-[260px] text-[10.5px] leading-relaxed text-ink-mute">
                Saytda tur sahifasini ochib “Arizani yuborish” tugmasini sinab ko‘ring — ariza shu
                yerda ko‘rinadi.
              </p>
              <a
                href="/tours"
                className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-brand px-3 text-[10px] font-semibold text-white"
              >
                Turlar sahifasi <ArrowUpRight size={11} />
              </a>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-black/[0.05]">
              {recent.map((item) => {
                const meta = STATUS[item.status] || STATUS.new;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onGo("applications")}
                      className="flex w-full items-center gap-2.5 py-2.5 text-left transition hover:opacity-70"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-shell text-[10px] font-bold text-ink-soft">
                        {item.name
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[11.5px] font-semibold">{item.name}</span>
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-ink-mute">
                          {item.tripTitle} · {formatPhone(item.phone)}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-[11px] font-bold">{money(item.total)}</span>
                        <span className="block text-[9px] text-ink-mute">
                          {formatWhen(item.createdAt).split(" · ")[0]}
                        </span>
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
            <h2 className="text-[13.5px] font-bold tracking-[-0.02em]">Arizalar holati</h2>
            <div className="mt-3 space-y-2.5">
              {STATUS_ORDER.map((status) => {
                const total = applications.length || 1;
                const percent = Math.round((counts[status] / total) * 100);
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="flex items-center gap-1.5 font-semibold text-ink-soft">
                        <span className={`h-1.5 w-1.5 rounded-full ${STATUS[status].dot}`} />
                        {STATUS[status].label}
                      </span>
                      <span className="text-ink-mute">
                        {counts[status]} ta{applications.length ? ` · ${percent}%` : ""}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-shell">
                      <div
                        className={`h-full rounded-full ${STATUS[status].dot}`}
                        style={{
                          width: applications.length
                            ? `${counts[status] ? Math.max(percent, 4) : 0}%`
                            : "0%",
                        }}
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
              Yangi turni saytga qo‘shish uchun studiyadan foydalaning.
            </h2>
            <button
              type="button"
              onClick={() => onGo("posts")}
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[10px] font-bold text-ink"
            >
              Post yozish <ArrowRight size={11} />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
