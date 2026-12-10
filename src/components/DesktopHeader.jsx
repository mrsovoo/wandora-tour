import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Heart, Search } from "lucide-react";
import Logo from "./Logo";
import { useApp } from "../store/AppContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const links = [
  { to: "/", label: "Kashf etish", end: true },
  { to: "/tours", label: "Yo‘nalishlar" },
  { to: "/wishlist", label: "Saqlanganlar" },
];

export default function DesktopHeader() {
  const { count } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 z-50 hidden border-b border-ink/[0.06] bg-paper/85 backdrop-blur-xl lg:block">
      <div className="mx-auto flex h-[78px] w-full max-w-[1340px] items-center gap-10 px-8">
        <Logo />

        <nav className="flex items-center gap-8">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `relative py-1 text-[13.5px] font-semibold transition ${
                  isActive ? "text-ink" : "text-ink-mute hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <span className="relative inline-block">
                  {link.label}
                  <span
                    className={`absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-ink transition ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </span>
              )}
            </NavLink>
          ))}
          <Link
            to="/#about"
            className="py-1 text-[13.5px] font-semibold text-ink-mute transition hover:text-ink"
          >
            Biz haqimizda
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              navigate(query.trim() ? `/tours?q=${encodeURIComponent(query.trim())}` : "/tours");
            }}
            className="hidden h-10 w-[220px] items-center gap-2 rounded-full border border-black/[0.07] bg-white px-4 transition focus-within:border-ink/25 xl:flex"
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

          <Link
            to="/wishlist"
            aria-label="Saqlanganlar"
            className="relative grid h-11 w-11 place-items-center rounded-full border border-black/[0.07] bg-white text-ink transition hover:border-black/20"
          >
            <Heart size={17} strokeWidth={1.9} />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[9.5px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          <Link
            to="/profile"
            className="hidden h-11 items-center rounded-full px-3 text-[13px] font-semibold text-ink-soft transition hover:text-ink xl:flex"
          >
            Kabinet
          </Link>

          <Link
            to="/tours"
            className="group flex h-11 items-center gap-2 rounded-full bg-ink pl-5 pr-4 text-[13px] font-semibold text-white transition hover:bg-ink-soft"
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
