import { NavLink } from "react-router-dom";
import { Compass, Heart, Home, User } from "lucide-react";

const tabs = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/tours", label: "Explore", icon: Compass },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
  { to: "/profile", label: "Profile", icon: User },
];

export default function BottomTabBar() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
        <nav className="pointer-events-auto flex h-[68px] items-center justify-around rounded-full bg-ink px-3 shadow-nav">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              className="group flex h-full w-14 items-center justify-center"
            >
              {({ isActive }) => (
                <span
                  className={`grid h-11 w-11 place-items-center rounded-full transition duration-300 ${
                    isActive ? "bg-white/[0.12] text-white" : "text-white/40"
                  }`}
                >
                  <Icon
                    size={21}
                    strokeWidth={isActive ? 2.1 : 1.8}
                    className={isActive ? "fill-white/15" : ""}
                  />
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
