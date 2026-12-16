import { useState } from "react";
import {
  ArrowUpRight,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Radio,
  Settings2,
  Users,
} from "lucide-react";
import Logo from "../components/Logo";
import Studio from "../pages/Studio";
import usePageTitle from "../hooks/usePageTitle";
import { useApp } from "../store/AppContext";
import AdminLogin from "./AdminLogin";
import Applications from "./Applications";
import Dashboard from "./Dashboard";
import LeadsSection from "./LeadsSection";
import OperatorsSection from "./OperatorsSection";
import SettingsGate from "./SettingsGate";
import SettingsSection from "./SettingsSection";
import UsersSection from "./UsersSection";

const tabs = [
  { key: "dashboard", label: "Boshqaruv", short: "Bosh", icon: LayoutDashboard },
  { key: "leads", label: "Lidlar", short: "Lidlar", icon: Inbox },
  { key: "applications", label: "Arizalar", short: "Arizalar", icon: ClipboardList },
  { key: "posts", label: "Postlar", short: "Postlar", icon: Newspaper },
  { key: "operators", label: "Operatorlar", short: "Operator", icon: Radio },
  { key: "users", label: "Mijozlar", short: "Mijozlar", icon: Users },
  { key: "settings", label: "Sozlamalar", short: "Sozlama", icon: Settings2 },
];

export default function AdminApp() {
  const { admin, logoutAdmin, applications } = useApp();
  const [tab, setTab] = useState("dashboard");
  const active = tabs.find((item) => item.key === tab) || tabs[0];
  const pending = applications.filter((item) => item.status === "new").length;

  usePageTitle(admin ? `admin: ${active.label}` : "admin: kirish");

  if (!admin) return <AdminLogin />;

  return (
    <div className="min-h-screen bg-shell">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[244px] flex-col border-r border-black/[0.06] bg-white px-4 pb-5 pt-6 lg:flex">
        <div className="px-2">
          <Logo />
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Admin panel
          </span>
        </div>

        <nav className="mt-6 space-y-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex w-full items-center gap-2.5 rounded-[13px] px-3 py-2.5 text-[12px] font-semibold transition ${
                  isActive
                    ? "bg-brand-50 text-brand-800"
                    : "text-ink-soft hover:bg-shell hover:text-ink"
                }`}
              >
                <Icon size={16} className={isActive ? "text-brand" : "text-ink-mute"} />
                {item.label}
                {item.key === "applications" && pending > 0 && (
                  <span className="ml-auto rounded-full bg-brand px-1.5 py-0.5 text-[9px] font-bold text-white">
                    {pending}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-black/[0.06] pt-4">
          <a
            href="/"
            className="flex items-center justify-between rounded-[12px] px-3 py-2 text-[11px] font-semibold text-ink-soft transition hover:bg-shell hover:text-ink"
          >
            Ommaviy sayt <ArrowUpRight size={12} />
          </a>
          <div className="flex items-center gap-2 rounded-[12px] bg-shell px-3 py-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[10px] font-bold text-brand-700">
              WA
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10.5px] font-bold">{admin.name}</p>
              <p className="truncate text-[9px] text-ink-mute">{admin.email}</p>
            </div>
            <button
              type="button"
              onClick={logoutAdmin}
              aria-label="Chiqish"
              className="ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-mute transition hover:bg-white hover:text-red-500"
            >
              <LogOut size={13} />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[244px]">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 border-b border-black/[0.05] bg-white/90 px-4 pb-2.5 pt-[max(10px,env(safe-area-inset-top))] backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Logo imgClassName="h-[30px]" />
              <span className="rounded-full bg-ink px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-white">
                Admin
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <a
                href="/"
                aria-label="Ommaviy sayt"
                className="grid h-8 w-8 place-items-center rounded-full bg-shell text-ink-soft"
              >
                <ArrowUpRight size={14} />
              </a>
              <button
                type="button"
                onClick={logoutAdmin}
                aria-label="Chiqish"
                className="grid h-8 w-8 place-items-center rounded-full bg-shell text-ink-soft transition hover:text-red-500"
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          {tab === "dashboard" && <Dashboard onGo={setTab} />}
          {tab === "leads" && <LeadsSection />}
          {tab === "applications" && <Applications />}
          {tab === "posts" && (
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">
                — Nashr
              </p>
              <h1 className="mt-1 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">
                Postlar
              </h1>
              <p className="mt-1 text-[11.5px] text-ink-mute">
                Yangiliklar bo‘limi va Telegram kanal uchun kontent.
              </p>
              <div className="mt-5">
                <Studio embedded />
              </div>
            </div>
          )}
          {tab === "operators" && <OperatorsSection />}
          {tab === "users" && <UsersSection />}
          {tab === "settings" && (
            <SettingsGate>
              <SettingsSection />
            </SettingsGate>
          )}
        </main>

        {/* Mobile bottom nav */}
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.06] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          <div className="grid grid-cols-7">
            {tabs.map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`relative flex flex-col items-center gap-1 whitespace-nowrap pb-2 pt-2.5 text-[8.5px] font-semibold transition ${
                    isActive ? "text-brand" : "text-ink-mute"
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-full transition ${
                      isActive ? "bg-brand-50" : ""
                    }`}
                  >
                    <Icon size={17} />
                  </span>
                  {item.short}
                  {item.key === "applications" && pending > 0 && (
                    <span className="absolute right-[22%] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[8.5px] font-bold text-white">
                      {pending}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
