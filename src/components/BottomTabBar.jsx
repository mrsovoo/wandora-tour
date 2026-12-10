import { NavLink } from "react-router-dom";
import { Compass, Heart, Home, User } from "lucide-react";

const tabs = [
  { to: "/", label: "Asosiy", icon: Home, end: true },
  { to: "/tours", label: "Kashf etish", icon: Compass },
  { to: "/wishlist", label: "Saqlangan", icon: Heart },
  { to: "/profile", label: "Profil", icon: User },
];

export default function BottomTabBar() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
        <nav className="pointer-events-auto flex h-[76px] items-center rounded-[34px] bg-ink px-2 shadow-nav">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              className="group flex h-full flex-1 flex-col items-center justify-center gap-[5px]"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-full transition duration-300 ${
                      isActive
                        ? "bg-white/10 text-white"
                        : "text-white/40 group-active:scale-95"
                    }`}
                  >
                    <Icon
                      size={19}
                      strokeWidth={isActive ? 2.1 : 1.8}
                      className={isActive ? "fill-white/15" : ""}
                    />
                  </span>
                  <span
                    className={`text-[9.5px] font-semibold leading-none tracking-[0.01em] transition ${
                      isActive ? "text-white" : "text-white/40"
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
