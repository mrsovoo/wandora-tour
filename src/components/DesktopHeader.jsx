import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Heart, Search, Send, UserRound } from "lucide-react";
import Logo from "./Logo";
import CurrencyToggle from "./CurrencyToggle";
import { useApp } from "../store/AppContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const links = [
  { to: "/", label: "Kashf etish", end: true },
  { to: "/tours", label: "Yo‘nalishlar" },
  { to: "/travelers", label: "Sayohatchilar" },
  { to: "/news", label: "Yangiliklar" },
  { to: "/wishlist", label: "Saqlanganlar" },
];

const telegramUrl = import.meta.env.VITE_TELEGRAM_URL || "https://t.me/wandoratour";

export default function DesktopHeader() {
  const { count, user } = useApp();
  const accountTo = user ? "/profile" : "/kirish";
  const accountLabel = user ? user.name.split(" ")[0] : "Kirish";
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 z-50 hidden border-b border-ink/[0.06] bg-paper/95 backdrop-blur-xl lg:block">
      <div className="mx-auto flex h-[78px] w-full max-w-[1340px] items-center gap-6 px-6 xl:gap-7 xl:px-8">
        <Logo className="shrink-0" />

        <nav className="flex min-w-0 items-center gap-3 xl:gap-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-2 text-[13px] font-semibold transition ${
                  isActive ? "text-brand-700" : "text-ink-mute hover:text-ink"
                } ${link.to === "/wishlist" ? "hidden xl:block" : ""}`
              }
            >
              {({ isActive }) => (
                <span className="relative inline-block">
                  {link.label}
                  <span
                    className={`absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-brand transition ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </span>
              )}
            </NavLink>
          ))}
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `relative shrink-0 whitespace-nowrap py-2 text-[13px] font-semibold transition ${
                isActive ? "text-brand-700" : "text-ink-mute hover:text-ink"
              }`
            }
          >
            Biz haqimizda
          </NavLink>
          <NavLink
            to="/yordam"
            className={({ isActive }) =>
              `relative hidden shrink-0 whitespace-nowrap py-2 text-[13px] font-semibold transition xl:block ${
                isActive ? "text-brand-700" : "text-ink-mute hover:text-ink"
              }`
            }
          >
            Yordam
          </NavLink>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              navigate(query.trim() ? `/tours?q=${encodeURIComponent(query.trim())}` : "/tours");
            }}
            className="hidden h-10 w-[170px] items-center gap-2 rounded-full border border-black/[0.07] bg-white px-3.5 transition focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10 xl:flex 2xl:w-[230px] 2xl:px-4"
          >
            <Search size={15} className="shrink-0 text-ink-mute" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Sayohat qidirish"
              className="h-full w-full bg-transparent text-[12.5px] font-medium outline-none"
              aria-label="Sayohat qidirish"
            />
          </form>

          <CurrencyToggle className="hidden xl:inline-flex" />

          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Telegram guruh"
            title="Telegram guruh"
            className="hidden h-11 w-11 place-items-center rounded-full border border-black/[0.07] bg-white text-ink transition hover:border-brand/40 hover:text-brand-700 xl:grid"
          >
            <Send size={16} strokeWidth={1.9} />
          </a>

          <Link
            to="/wishlist"
            aria-label="Saqlanganlar"
            className="relative grid h-11 w-11 place-items-center rounded-full border border-black/[0.07] bg-white text-ink transition hover:border-brand/40 hover:text-brand-700"
          >
            <Heart size={17} strokeWidth={1.9} />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[9.5px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          <Link
            to={accountTo}
            aria-label={user ? "Kabinet" : "Kirish"}
            className="relative grid h-11 w-11 place-items-center rounded-full border border-black/[0.07] bg-white text-ink transition hover:border-brand/40 hover:text-brand-700 xl:hidden"
          >
            <UserRound size={17} strokeWidth={1.9} />
            {user && (
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            )}
          </Link>

          <Link
            to={accountTo}
            className="hidden h-11 items-center gap-2 whitespace-nowrap rounded-full border border-black/[0.07] bg-white px-3.5 text-[12.5px] font-semibold text-ink transition hover:border-brand/40 hover:text-brand-700 xl:flex 2xl:px-4"
          >
            <UserRound size={15} strokeWidth={1.9} />
            <span className={user ? "hidden 2xl:inline" : ""}>{accountLabel}</span>
            {user && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
          </Link>

          <Link
            to="/tours"
            className="group flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-brand pl-4 pr-3.5 text-[12.5px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(10,127,224,0.9)] transition hover:bg-brand-700 xl:pl-5 xl:pr-4"
          >
            Sayohat rejalash
            <ArrowUpRight
              size={15}
              className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </header>
  );
}
