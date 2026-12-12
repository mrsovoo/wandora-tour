import { NavLink } from "react-router-dom";
import { Clapperboard, Compass, Heart, Home, User } from "lucide-react";

const tabs = [
  { to: "/", label: "Asosiy", icon: Home, end: true },
  { to: "/tours", label: "Kashf etish", icon: Compass },
  { to: "/reels", label: "Reels", icon: Clapperboard },
  { to: "/wishlist", label: "Saqlangan", icon: Heart },
  { to: "/profile", label: "Profil", icon: User },
];

export default function BottomTabBar() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-4 pb-[max(12px,env(safe-area-inset-bottom))] sm:max-w-[560px]">
        <nav className="pointer-events-auto flex h-[74px] items-center gap-1 rounded-[32px] border border-white/10 bg-ink px-2 shadow-nav">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              className="group flex h-full flex-1 flex-col items-center justify-center gap-[6px] rounded-[24px]"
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
                    <Icon
                      size={19}
                      strokeWidth={isActive ? 2.2 : 1.9}
                      className={isActive ? "fill-white/15" : ""}
                    />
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
