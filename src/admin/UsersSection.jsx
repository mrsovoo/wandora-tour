import { useMemo, useState } from "react";
import { BadgeCheck, Mail, Phone, Search, UserRound, X } from "lucide-react";
import { formatPhone, useApp } from "../store/AppContext";
import { formatWhen, normalize } from "./status";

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

export default function UsersSection() {
  const { users, applications } = useApp();
  const [query, setQuery] = useState("");

  const directory = useMemo(() => {
    const map = new Map();
    users.forEach((user) => {
      map.set(user.phone, {
        name: user.name,
        email: user.email,
        phone: user.phone,
        verified: Boolean(user.verified),
        createdAt: user.createdAt,
        apps: 0,
      });
    });
    applications.forEach((application) => {
      const existing = map.get(application.phone);
      if (existing) {
        existing.apps += 1;
      } else {
        map.set(application.phone, {
          name: application.name,
          email: application.email,
          phone: application.phone,
          verified: false,
          createdAt: application.createdAt,
          apps: 1,
        });
      }
    });
    return [...map.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [users, applications]);

  const filtered = useMemo(() => {
    const term = normalize(query).trim();
    if (!term) return directory;
    return directory.filter((item) =>
      [item.name, item.phone, item.email].map(normalize).some((value) => value.includes(term))
    );
  }, [directory, query]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">
            — Baza
          </p>
          <h1 className="mt-1 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">Mijozlar</h1>
          <p className="mt-1 text-[11.5px] text-ink-mute">
            {users.length} ta tasdiqlangan hisob · {directory.length} ta aloqa
          </p>
        </div>
        <label className="flex h-9 w-full items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 sm:w-[240px]">
          <Search size={13} className="shrink-0 text-ink-mute" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ism, telefon, email"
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
            {directory.length ? "Hech narsa topilmadi" : "Hozircha mijoz yo‘q"}
          </p>
          <p className="mx-auto mt-1 max-w-[300px] text-[11.5px] leading-relaxed text-ink-mute">
            Saytda telefon raqamini tasdiqlab ro‘yxatdan o‘tgan yoki ariza qoldirgan har bir kishi
            shu ro‘yxatga tushadi.
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-[22px] border border-black/[0.06] bg-white">
          <div className="hidden grid-cols-[1.4fr_1.3fr_0.7fr_1fr_0.9fr] gap-3 border-b border-black/[0.06] bg-shell/60 px-4 py-2.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute lg:grid">
            <span>Mijoz</span>
            <span>Aloqa</span>
            <span>Arizalar</span>
            <span>Qo‘shilgan</span>
            <span className="text-right">Holat</span>
          </div>
          <ul className="divide-y divide-black/[0.04]">
            {filtered.map((item) => (
              <li
                key={item.phone}
                className="grid gap-3 px-4 py-3 lg:grid-cols-[1.4fr_1.3fr_0.7fr_1fr_0.9fr] lg:items-center"
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700">
                    {initials(item.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-bold">{item.name || "—"}</p>
                    <p className="truncate text-[10px] text-ink-mute">{item.email || "email yo‘q"}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={`tel:+998${item.phone}`}
                    className="inline-flex items-center gap-1 rounded-full bg-shell px-2 py-1 text-[10px] font-semibold transition hover:text-brand"
                  >
                    <Phone size={10} /> {formatPhone(item.phone)}
                  </a>
                  {item.email && (
                    <a
                      href={`mailto:${item.email}`}
                      aria-label="Email yozish"
                      className="grid h-6 w-6 place-items-center rounded-full bg-shell text-ink-soft transition hover:text-brand"
                    >
                      <Mail size={11} />
                    </a>
                  )}
                </div>

                <div className="text-[11px]">
                  <span className="lg:hidden">Arizalar: </span>
                  <span className="font-semibold">{item.apps}</span>
                </div>

                <div className="text-[10.5px] text-ink-mute">{formatWhen(item.createdAt)}</div>

                <div className="lg:text-right">
                  {item.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                      <BadgeCheck size={10} /> Tasdiqlangan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-2 py-0.5 text-[9.5px] font-semibold text-ink-mute">
                      Mehmon ariza
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
