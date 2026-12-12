import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Clapperboard,
  Compass,
  Heart,
  Info,
  LogOut,
  Newspaper,
  PenLine,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import Logo from "./Logo";
import { formatPhone, useApp } from "../store/AppContext";

const links = [
  { to: "/", label: "Kashf etish", hint: "Bosh sahifa va yo‘nalishlar", icon: Compass },
  { to: "/tours", label: "Safarlar", hint: "Sanalar va narxlar", icon: Sparkles },
  { to: "/reels", label: "Reels", hint: "Harakatdagi sayohat", icon: Clapperboard },
  { to: "/travelers", label: "Sayohatchilar", hint: "Kim qayerga yo‘l olgan", icon: Users },
  { to: "/news", label: "Yangiliklar", hint: "Kanal postlari", icon: Newspaper },
  { to: "/wishlist", label: "Saqlanganlar", hint: "Tanlangan joylar", icon: Heart },
  { to: "/studio", label: "Kontent studiyasi", hint: "Post yozish va kanalga chiqarish", icon: PenLine },
  { to: "/#about", label: "Biz haqimizda", hint: "Wandora Tour haqida", icon: Info },
];

export default function MobileMenu({ open, onClose }) {
  const location = useLocation();
  const { user, logout, count } = useApp();

  useEffect(() => {
    onClose();
    // Close when the route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const badge = user?.name
    ?.split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end justify-center bg-ink/45 backdrop-blur-[3px] lg:hidden"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menyu"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[92vh] w-full max-w-[480px] animate-sheet-up overflow-y-auto rounded-t-[30px] bg-paper px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 shadow-float sm:max-w-[560px]"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-ink/15" />
        <div className="mt-3 flex items-center justify-between">
          <Logo imgClassName="h-[32px]" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Menyuni yopish"
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink-soft ring-1 ring-black/5"
          >
            <X size={16} />
          </button>
        </div>

        {user ? (
          <Link
            to="/profile"
            className="mt-4 flex items-center gap-3 rounded-[20px] border border-black/[0.05] bg-white p-3.5"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-[13px] font-bold text-white">
              {badge}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-bold">{user.name}</span>
              <span className="mt-0.5 block text-[10px] text-ink-mute">
                {formatPhone(user.phone)} · tasdiqlangan
              </span>
            </span>
            <ArrowUpRight size={15} className="shrink-0 text-ink-mute" />
          </Link>
        ) : (
          <Link
            to="/kirish"
            className="mt-4 flex items-center gap-3 rounded-[20px] bg-ink p-4 text-white"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10">
              <UserRound size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-bold">Kirish yoki ro‘yxatdan o‘tish</span>
              <span className="mt-0.5 block text-[10px] text-white/55">
                Arizalaringiz shu hisobda saqlanadi
              </span>
            </span>
            <ArrowRight size={15} className="shrink-0 text-white/70" />
          </Link>
        )}

        <nav className="mt-4 overflow-hidden rounded-[20px] border border-black/[0.05] bg-white">
          {links.map(({ to, label, hint, icon: Icon }, index) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 ${
                index ? "border-t border-black/[0.05]" : ""
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-shell text-ink-soft">
                <Icon size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold">{label}</span>
                <span className="mt-0.5 block truncate text-[10px] text-ink-mute">{hint}</span>
              </span>
              {to === "/wishlist" && count > 0 && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9.5px] font-bold text-brand-800">
                  {count}
                </span>
              )}
              <ArrowUpRight size={14} className="shrink-0 text-ink-mute" />
            </Link>
          ))}
        </nav>

        {user && (
          <div className="mt-3 flex items-center gap-2">
            <Link
              to="/profile"
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand text-[11.5px] font-semibold text-white"
            >
              Profil va arizalar <ArrowRight size={13} />
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                onClose();
              }}
              aria-label="Chiqish"
              className="grid h-11 w-11 place-items-center rounded-full border border-black/10 text-ink-mute"
            >
              <LogOut size={15} />
            </button>
          </div>
        )}

        <p className="mt-4 text-center text-[9.5px] text-ink-mute">
          Wandora Tour · shoshilmas sayohatchilar uchun
        </p>
      </div>
    </div>
  );
}
