import { NavLink } from "react-router-dom";
import { Compass, Home, UserRound } from "lucide-react";
import { useApp } from "../store/AppContext";

/**
 * Mobil navigatsiya — atigi uchta bo‘lim: Asosiy, Safarlar, Profil.
 * Yangiliklar, saqlanganlar, yordam va hujjatlar sayt oxiridagi footerda.
 */
export default function BottomTabBar() {
  const { user } = useApp();
  const tabs = [
    { to: "/", label: "Asosiy", icon: Home, end: true },
    { to: "/tours", label: "Safarlar", icon: Compass },
    // Kirgan bo‘lsa — kabinet, aks holda kirish sahifasi.
    { to: user ? "/profile" : "/kirish", label: user ? "Profil" : "Kirish", icon: UserRound },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-4 pb-[max(12px,env(safe-area-inset-bottom))] sm:max-w-[560px]">
        <nav className="pointer-events-auto flex h-[68px] items-center gap-1 rounded-[30px] border border-white/10 bg-ink/95 px-2 shadow-nav backdrop-blur-xl">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              className="group flex h-full flex-1 flex-col items-center justify-center gap-[5px] rounded-[24px]"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-full transition duration-300 ${
                      isActive
                        ? "bg-brand text-white shadow-[0_6px_14px_-6px_rgba(10,127,224,0.9)]"
                        : "text-white/45 group-active:scale-95 group-hover:text-white/70"
                    }`}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                  </span>
                  <span
                    className={`text-[9.5px] font-semibold leading-none tracking-[0.01em] transition ${
                      isActive ? "text-white" : "text-white/45"
                    }`}
                  >
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
